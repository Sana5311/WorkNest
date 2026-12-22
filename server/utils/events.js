import Notification from "../models/Notification.js";
import ActivityLog from "../models/ActivityLog.js";
import Task from "../models/Task.js";
import Project from "../models/Project.js";
import User from "../models/User.js";
import { dateKey } from "./scope.js";
let io;
export const bindEvents = server => { io = server; };

// Persist first so offline users receive notifications after reconnecting.
export async function notify(recipient, type, message, task, dedupeKey) {
    if (!recipient) return;
    try {
        const doc = await Notification.create({ recipient, type, message, task, dedupeKey });
        io?.to("user:" + recipient).emit("notification:new", doc.toObject());
    } catch (error) {
        if (error.code !== 11000) console.error("Notification write failed:", error.name);
    }
}

export async function logActivity(actor, action, project, task, description) {
    try {
        await ActivityLog.create({ actor, action, project, task, description });
    } catch (error) {
        console.error("Activity write failed:", error.name);
    }
}

// Reminder runs on startup and hourly; dedupe by task, assignee, due date and stage.
export async function sendDeadlineReminders(now = new Date()) {
    const today = dateKey(now);
    const tomorrow = dateKey(new Date(now.getTime() + 86400000));
    const end = new Date(tomorrow + "T23:59:59.999Z");
    const tasks = await Task.find({ status: { $ne: "Completed" }, deadline: { $lte: end } })
        .select("title deadline assignedTo project").lean();
    for (const task of tasks) {
        const project = await Project.findById(task.project).select("teamMembers").lean();
        if (!project?.teamMembers.some(id => String(id) === String(task.assignedTo))) continue;
        if (!await User.exists({ _id: task.assignedTo, isActive: true })) continue;
        const due = dateKey(task.deadline);
        const stage = due < today ? "overdue" : "upcoming";
        await notify(task.assignedTo, "deadline",
            stage === "overdue" ? `Task "${task.title}" is overdue (${due}).` : `Task "${task.title}" is due ${due}.`,
            task._id, `deadline:${task._id}:${task.assignedTo}:${due}:${stage}`);
    }
}
