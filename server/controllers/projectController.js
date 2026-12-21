import mongoose from "mongoose";
import Project from "../models/Project.js";
import User from "../models/User.js";

// Helper function to generate errors
const fail = (status, message) => {
    const error = new Error(message);
    error.statusCode = status;
    throw error;
};

// Validate MongoDB ID
const validId = (id) => {
    return typeof id === "string" &&
        mongoose.isObjectIdOrHexString(id);
};

// Validate assigned manager
const validateManager = async(managerId) => {
    if (!validId(managerId)) {
        fail(400, "Invalid manager ID");
    }

    const manager = await User.findOne({
        _id: managerId,
        role: "manager",
        isActive: true
    });

    if (!manager) {
        fail(400, "Invalid or inactive project manager");
    }
};

// Validate assigned developers
const validateTeam = async(teamMembers) => {
    if (!Array.isArray(teamMembers)) {
        fail(400, "Team members must be an array");
    }

    if (!teamMembers.every(validId)) {
        fail(400, "Invalid developer ID");
    }

    const uniqueMembers = [
        ...new Set(teamMembers.map(id => id.toLowerCase()))
    ];

    const count = await User.countDocuments({
        _id: { $in: uniqueMembers },
        role: "developer",
        isActive: true
    });

    if (count !== uniqueMembers.length) {
        fail(400, "One or more developers are invalid or inactive");
    }

    return uniqueMembers;
};

// Populate user details instead of only IDs
const populateProject = (query) => {
    return query
        .populate("createdBy", "name email role")
        .populate("manager", "name email role")
        .populate("teamMembers", "name email role");
};

// Restrict project access according to role
const accessFilter = (user) => {
    if (user.role === "admin") {
        return {};
    }

    if (user.role === "manager") {
        return { manager: user._id };
    }

    if (user.role === "developer") {
        return { teamMembers: user._id };
    }

    fail(403, "Access denied");
};

// ==========================================
// CREATE PROJECT
// ==========================================

export const createProject = async(req, res, next) => {
    try {
        if (req.user.role !== "admin") {
            fail(403, "Only administrators can create projects");
        }

        const {
            name,
            description,
            manager,
            teamMembers = [],
            startDate,
            deadline,
            priority
        } = req.body;

        await validateManager(manager);

        const members = await validateTeam(teamMembers);

        const project = await Project.create({
            name,
            description,
            manager,
            teamMembers: members,
            startDate,
            deadline,
            priority,
            createdBy: req.user._id
        });

        const result = await populateProject(
            Project.findById(project._id)
        );

        res.status(201).json({
            success: true,
            message: "Project created successfully",
            project: result
        });

    } catch (error) {
        next(error);
    }
};

// ==========================================
// GET ALL ACCESSIBLE PROJECTS
// ==========================================

export const getProjects = async(req, res, next) => {
    try {
        const filter = accessFilter(req.user);

        const projects = await populateProject(
            Project.find(filter)
            .sort({ createdAt: -1 })
        );

        res.status(200).json({
            success: true,
            count: projects.length,
            projects
        });

    } catch (error) {
        next(error);
    }
};

// ==========================================
// GET SINGLE PROJECT
// ==========================================

export const getProjectById = async(req, res, next) => {
    try {
        const project = await populateProject(
            Project.findOne({
                _id: req.params.id,
                ...accessFilter(req.user)
            })
        );

        if (!project) {
            fail(404, "Project not found");
        }

        res.status(200).json({
            success: true,
            project
        });

    } catch (error) {
        next(error);
    }
};

// ==========================================
// UPDATE PROJECT
// ==========================================

export const updateProject = async(req, res, next) => {
    try {
        if (!["admin", "manager"].includes(req.user.role)) {
            fail(403, "You cannot update projects");
        }

        const project = await Project.findOne({
            _id: req.params.id,
            ...accessFilter(req.user)
        });

        if (!project) {
            fail(404, "Project not found");
        }

        const allowedFields = [
            "name",
            "description",
            "startDate",
            "deadline",
            "priority",
            "status",
            "teamMembers"
        ];

        // Only admin can change project manager
        if (req.user.role === "admin") {
            allowedFields.push("manager");
        }

        for (const field of Object.keys(req.body)) {
            if (!allowedFields.includes(field)) {
                fail(400, `Cannot update field: ${field}`);
            }
        }

        if (req.body.manager !== undefined) {
            await validateManager(req.body.manager);
        }

        if (req.body.teamMembers !== undefined) {
            req.body.teamMembers = await validateTeam(
                req.body.teamMembers
            );
        }

        // Update only permitted fields
        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                project[field] = req.body[field];
            }
        }

        // Validate project dates
        if (!project.startDate ||
            !project.deadline ||
            project.deadline < project.startDate) {
            fail(400, "Invalid project dates");
        }

        // Save with schema validation
        await project.save();

        const result = await populateProject(
            Project.findById(project._id)
        );

        res.status(200).json({
            success: true,
            message: "Project updated successfully",
            project: result
        });

    } catch (error) {
        next(error);
    }
};

// ==========================================
// DELETE PROJECT
// ==========================================

export const deleteProject = async(req, res, next) => {
    try {
        if (req.user.role !== "admin") {
            fail(403, "Only administrators can delete projects");
        }

        const project = await Project.findByIdAndDelete(
            req.params.id
        );

        if (!project) {
            fail(404, "Project not found");
        }

        res.status(200).json({
            success: true,
            message: "Project deleted successfully"
        });

    } catch (error) {
        next(error);
    }
};