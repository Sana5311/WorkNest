import Attachment from "../models/Attachment.js";
import { notify, logActivity } from "../utils/events.js";
import { listQuery } from "../utils/listQuery.js";
import mongoose from "mongoose";
import Task from "../models/Task.js";
import Project from "../models/Project.js";
import User from "../models/User.js";
import Comment from "../models/Comment.js";
import ProgressUpdate from "../models/ProgressUpdate.js";
import updateProjectProgress from "../utils/updateProjectProgress.js";

// Generate an HTTP error
const fail = (status, message) => {
    const error = new Error(message);
    error.statusCode = status;
    throw error;
};

const validId = id =>
    typeof id === "string" &&
    mongoose.isObjectIdOrHexString(id);

const sameId = (a, b) => String(a) === String(b);

// Wrap asynchronous controllers
const asyncHandler = fn => async(req, res, next) => {
    try {
        await fn(req, res);
    } catch (error) {
        next(error);
    }
};

// Populate task information
const populateTask = query => query
    .populate("project", "name status deadline")
    .populate("assignedTo", "name email role")
    .populate("createdBy", "name email role")
    .populate("reviewedBy", "name email role");

// Check project management permissions
const canManage = (user, project) =>
    user.role === "admin" ||
    (
        user.role === "manager" &&
        sameId(project.manager, user._id)
    );

// Find task and verify access
export const findAccessibleTask = async(id, user) => {

    if (!validId(id)) {
        fail(400, "Invalid task ID");
    }

    const task = await Task.findById(id);

    if (!task) {
        fail(404, "Task not found");
    }

    const project = await Project.findById(task.project);

    if (!project) {
        fail(404, "Project not found");
    }

    const developerAccess =
        user.role === "developer" &&
        sameId(task.assignedTo, user._id) &&
        project.teamMembers.some(
            member => sameId(member, user._id)
        );

    if (!canManage(user, project) && !developerAccess) {
        fail(404, "Task not found");
    }

    return { task, project };
};

// Validate assigned developer
const validateDeveloper = async(id, project) => {

    if (!validId(id)) {
        fail(400, "Invalid developer ID");
    }

    const developer = await User.findOne({
        _id: id,
        role: "developer",
        isActive: true
    });

    if (!developer) {
        fail(400, "Invalid or inactive developer");
    }

    if (!project.teamMembers.some(
            member => sameId(member, id)
        )) {
        fail(400, "Developer must belong to the project team");
    }
};

// Validate task dates
const validateDates = (task, project) => {

    if (!task.startDate || !task.deadline ||
        Number.isNaN(new Date(task.startDate).getTime()) ||
        Number.isNaN(new Date(task.deadline).getTime())) {
        fail(400, "Invalid task dates");
    }

    if (new Date(task.deadline) < new Date(task.startDate)) {
        fail(400, "Deadline cannot be before start date");
    }

    if (new Date(task.startDate) < project.startDate ||
        new Date(task.deadline) > project.deadline) {
        fail(400, "Task dates must be within project dates");
    }
};

// CREATE TASK
export const createTask = asyncHandler(async(req, res) => {
    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) fail(400, "A JSON object is required");

    const {
        title,
        description,
        project: projectId,
        assignedTo,
        priority,
        startDate,
        deadline
    } = req.body;

    if (!validId(projectId)) {
        fail(400, "Invalid project ID");
    }

    const project = await Project.findById(projectId);

    if (!project || !canManage(req.user, project)) {
        fail(404, "Project not found");
    }

    await validateDeveloper(assignedTo, project);

    const task = new Task({
        title,
        description,
        project: projectId,
        assignedTo,
        priority,
        startDate,
        deadline,
        createdBy: req.user._id
    });

    validateDates(task, project);

    await task.save();

    await updateProjectProgress(projectId);
    await notify(task.assignedTo, "assignment", `New task assigned: ${task.title}`, task._id);
    await logActivity(req.user._id, "task.create", project._id, task._id, `Created task "${task.title}"`);

    const result = await populateTask(
        Task.findById(task._id)
    );

    res.status(201).json({
        success: true,
        message: "Task created successfully",
        task: result
    });
});

// GET ALL ACCESSIBLE TASKS
export const getTasks = asyncHandler(async(req, res) => {

    let filter = {};

    if (req.user.role === "manager") {

        const projects = await Project.find({
            manager: req.user._id
        }).select("_id");

        filter.project = {
            $in: projects.map(project => project._id)
        };

    } else if (req.user.role === "developer") {

        const projects = await Project.find({
            teamMembers: req.user._id
        }).select("_id");

        filter.project = {
            $in: projects.map(project => project._id)
        };

        filter.assignedTo = req.user._id;
    }

    const options = listQuery(req.query, ["title", "description"], ["To Do", "In Progress", "Review", "Completed"]);
    Object.assign(filter, options.filter);
    const query = Task.find(filter).sort(options.sort);
    if (options.paginated) query.skip((options.page - 1) * options.limit).limit(options.limit);
    const [tasks, total] = await Promise.all([populateTask(query), Task.countDocuments(filter)]);

    res.json({
        success: true,
        count: tasks.length,
        total, page: options.paginated ? options.page : 1,
        tasks
    });
});

// GET SINGLE TASK
export const getTaskById = asyncHandler(async(req, res) => {

    const { task } = await findAccessibleTask(
        req.params.id,
        req.user
    );

    const result = await populateTask(
        Task.findById(task._id)
    );

    res.json({
        success: true,
        task: result
    });
});

// UPDATE TASK DETAILS
export const updateTask = asyncHandler(async(req, res) => {
    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) fail(400, "A JSON object is required");

    const { task, project } = await findAccessibleTask(
        req.params.id,
        req.user
    );

    if (!canManage(req.user, project)) {
        fail(403, "Permission denied");
    }

    if (["Review", "Completed"].includes(task.status)) {
        fail(400, "Cannot edit a task under review or completed");
    }

    const previousAssignee = String(task.assignedTo);
    const allowedFields = [
        "title",
        "description",
        "assignedTo",
        "priority",
        "startDate",
        "deadline"
    ];

    for (const field of Object.keys(req.body)) {

        if (!allowedFields.includes(field)) {
            fail(400, `Cannot update field: ${field}`);
        }
    }

    if (req.body.assignedTo !== undefined) {

        await validateDeveloper(
            req.body.assignedTo,
            project
        );

        if (
            task.status !== "To Do" &&
            !sameId(task.assignedTo, req.body.assignedTo)
        ) {
            fail(400, "Cannot reassign a task after work has started");
        }
    }

    for (const field of allowedFields) {

        if (req.body[field] !== undefined) {
            task[field] = req.body[field];
        }
    }

    validateDates(task, project);

    await task.save();
    if (previousAssignee !== String(task.assignedTo)) await notify(task.assignedTo, "assignment", `Task assigned: ${task.title}`, task._id);
    await logActivity(req.user._id, "task.update", task.project, task._id, `Updated task "${task.title}"`);

    res.json({
        success: true,
        message: "Task updated successfully",
        task: await populateTask(Task.findById(task._id))
    });
});

// DELETE TASK
export const deleteTask = asyncHandler(async(req, res) => {

    const { task, project } = await findAccessibleTask(
        req.params.id,
        req.user
    );

    if (!canManage(req.user, project)) {
        fail(403, "Permission denied");
    }

    await Comment.deleteMany({ task: task._id });

    await ProgressUpdate.deleteMany({
        task: task._id
    });

    await Attachment.deleteMany({ task: task._id });
    await task.deleteOne();
    await logActivity(req.user._id, "task.delete", project._id, task._id, `Deleted task "${task.title}"`);

    await updateProjectProgress(project._id);

    res.json({
        success: true,
        message: "Task deleted successfully"
    });
});

// DEVELOPER STARTS TASK
export const startTask = asyncHandler(async(req, res) => {

    const { task } = await findAccessibleTask(
        req.params.id,
        req.user
    );

    if (task.status !== "To Do") {
        fail(400, "Only To Do tasks can be started");
    }

    task.status = "In Progress";

    await task.save();

    res.json({
        success: true,
        message: "Task started successfully",
        task
    });
});

// UPDATE TASK PROGRESS
export const updateTaskProgress = asyncHandler(async(req, res) => {
    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) fail(400, "A JSON object is required");

    const { task } = await findAccessibleTask(
        req.params.id,
        req.user
    );

    const { progress, note = "" } = req.body;

    if (task.status !== "In Progress") {
        fail(400, "Task must be in progress");
    }

    if (!Number.isInteger(progress) ||
        progress < 0 || progress > 100) {
        fail(400, "Progress must be an integer between 0 and 100");
    }

    if (typeof note !== "string" || note.length > 1000) {
        fail(400, "Invalid progress note");
    }

    const previousProgress = task.progress;

    task.progress = progress;

    await task.save();

    await ProgressUpdate.create({
        task: task._id,
        updatedBy: req.user._id,
        previousProgress,
        newProgress: progress,
        note
    });
    await logActivity(req.user._id, "task.progress", task.project, task._id, `Updated "${task.title}" to ${progress}%`);

    res.json({
        success: true,
        message: "Progress updated successfully",
        task
    });
});

// SUBMIT TASK FOR REVIEW
export const submitTask = asyncHandler(async(req, res) => {

    const { task, project } = await findAccessibleTask(
        req.params.id,
        req.user
    );

    if (task.status !== "In Progress") {
        fail(400, "Task must be in progress");
    }

    if (task.progress !== 100) {
        fail(400, "Complete the task before submitting");
    }

    task.status = "Review";
    task.submittedAt = new Date();

    await task.save();
    await notify(project.manager, "review", `Task awaiting review: ${task.title}`, task._id);
    await logActivity(req.user._id, "task.submit", task.project, task._id, `Submitted "${task.title}" for review`);

    res.json({
        success: true,
        message: "Task submitted for review",
        task
    });
});

// APPROVE OR REJECT TASK
export const reviewTask = asyncHandler(async(req, res) => {
    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) fail(400, "A JSON object is required");

    const { task, project } = await findAccessibleTask(
        req.params.id,
        req.user
    );

    if (!canManage(req.user, project)) {
        fail(403, "Permission denied");
    }

    if (task.status !== "Review") {
        fail(400, "Task is not awaiting review");
    }

    const { action, feedback = "" } = req.body;

    if (!["approve", "reject"].includes(action)) {
        fail(400, "Invalid review action");
    }

    if (typeof feedback !== "string" ||
        feedback.length > 1000) {
        fail(400, "Invalid feedback");
    }

    if (action === "reject" && !feedback.trim()) {
        fail(400, "Rejection feedback is required");
    }

    task.reviewedBy = req.user._id;
    task.reviewedAt = new Date();
    task.reviewFeedback = feedback.trim();

    if (action === "approve") {

        task.status = "Completed";
        task.progress = 100;
        task.completedAt = new Date();

    } else {

        task.status = "In Progress";
        task.completedAt = null;
    }

    await task.save();

    await updateProjectProgress(project._id);
    await notify(task.assignedTo, action === "approve" ? "approval" : "rejection", `Task ${action === "approve" ? "approved" : "returned for changes"}: ${task.title}`, task._id);
    await logActivity(req.user._id, "task." + action, task.project, task._id, `Reviewed "${task.title}": ${action}`);

    res.json({
        success: true,
        message: action === "approve" ?
            "Task approved successfully" :
            "Task returned for correction",
        task
    });
});

// ADD COMMENT
export const addComment = asyncHandler(async(req, res) => {
    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) fail(400, "A JSON object is required");

    const { task } = await findAccessibleTask(
        req.params.id,
        req.user
    );

    const { message } = req.body;

    if (typeof message !== "string" ||
        !message.trim() || message.length > 2000) {
        fail(400, "Enter a valid comment");
    }

    const comment = await Comment.create({
        task: task._id,
        user: req.user._id,
        message: message.trim()
    });

    await comment.populate("user", "name role");
    await logActivity(req.user._id, "task.comment", task.project, task._id, `Commented on "${task.title}"`);

    res.status(201).json({
        success: true,
        message: "Comment added successfully",
        comment
    });
});

// GET COMMENTS
export const getComments = asyncHandler(async(req, res) => {

    const { task } = await findAccessibleTask(
        req.params.id,
        req.user
    );

    const comments = await Comment.find({
            task: task._id
        })
        .populate("user", "name role")
        .sort({ createdAt: -1 });

    res.json({
        success: true,
        comments
    });
});

// GET PROGRESS HISTORY
export const getProgressHistory = asyncHandler(async(req, res) => {

    const { task } = await findAccessibleTask(
        req.params.id,
        req.user
    );

    const updates = await ProgressUpdate.find({
            task: task._id
        })
        .populate("updatedBy", "name role")
        .sort({ createdAt: -1 });

    res.json({
        success: true,
        updates
    });
});