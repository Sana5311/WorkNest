import express from "express";
import { protect, authorize } from "../middleware/authMiddleware.js";
import Project from "../models/Project.js";
import Task from "../models/Task.js";
import User from "../models/User.js";
import Notification from "../models/Notification.js";
import ActivityLog from "../models/ActivityLog.js";
import { projectScope, taskScope, isOverdue } from "../utils/scope.js";
import mongoose from "mongoose";

const router = express.Router();
router.use(protect);

const getScope = async user => {
    const projects = await Project.find(projectScope(user)).select("name status progress manager teamMembers deadline").lean();
    const ids = projects.map(p => p._id);
    return { projects, ids };
};
router.get("/analytics", async (req, res) => {
    const { projects, ids } = await getScope(req.user);
    const tasks = await Task.find(taskScope(req.user, ids)).select("status deadline assignedTo completedAt").lean();
    const memberIds = [...new Set(projects.flatMap(p => p.teamMembers.map(String)))];
    const users = await User.find(req.user.role === "admin"
        ? { role: "developer", isActive: true }
        : { _id: { $in: req.user.role === "developer" ? [req.user._id] : memberIds }, isActive: true })
        .select("name email role").sort({ name: 1 }).lean();
    const statusCounts = Object.fromEntries(["To Do", "In Progress", "Review", "Completed"].map(s => [s, tasks.filter(t => t.status === s).length]));
    const team = users.map(user => {
        const assigned = tasks.filter(t => String(t.assignedTo) === String(user._id));
        const completed = assigned.filter(t => t.status === "Completed").length;
        const onTime = assigned.filter(t => t.status === "Completed" && t.completedAt && t.deadline && t.completedAt.toISOString().slice(0, 10) <= t.deadline.toISOString().slice(0, 10)).length;
        return { ...user, assigned: assigned.length, completed, overdue: assigned.filter(t => isOverdue(t)).length, onTime,
            completionRate: assigned.length ? Math.round(100 * completed / assigned.length) : 0 };
    });
    res.json({ success: true, projects: projects.map(({ _id, name, status, progress, deadline }) => ({ _id, name, status, progress, deadline })),
        projectStats: { total: projects.length, active: projects.filter(p => p.status === "In Progress").length, completed: projects.filter(p => p.status === "Completed").length },
        taskStats: { total: tasks.length, pending: tasks.length - statusCounts.Completed, overdue: tasks.filter(t => isOverdue(t)).length, statuses: statusCounts },
        team });
});
router.get("/team", authorize("admin", "manager"), async (req, res) => {
    const { projects } = await getScope(req.user);
    const ids = projects.flatMap(p => [...p.teamMembers, p.manager]);
    const users = await User.find(req.user.role === "admin" ? {} : { _id: { $in: ids } }).select("name email role isActive createdAt").sort({ name: 1 }).lean();
    res.json({ success: true, users, count: users.length });
});
router.get("/notifications", async (req, res) => {
    const filter = { recipient: req.user._id };
    const page = Math.max(1, Math.min(10000, parseInt(req.query.page, 10) || 1));
    const [notifications, unread, total] = await Promise.all([
        Notification.find(filter).sort({ createdAt: -1, _id: -1 }).skip((page - 1) * 30).limit(30).lean(),
        Notification.countDocuments({ ...filter, read: false }), Notification.countDocuments(filter)
    ]);
    res.json({ success: true, notifications, unread, total, page });
});
router.patch("/notifications/read-all", async (req, res) => {
    await Notification.updateMany({ recipient: req.user._id, read: false }, { read: true });
    res.json({ success: true });
});
router.patch("/notifications/:id/read", async (req, res) => {
    if (!mongoose.isObjectIdOrHexString(req.params.id)) return res.status(400).json({ message: "Invalid notification ID" });
    const result = await Notification.findOneAndUpdate({ _id: req.params.id, recipient: req.user._id }, { read: true });
    if (!result) return res.status(404).json({ message: "Notification not found" });
    res.json({ success: true });
});
router.get("/activity", authorize("admin", "manager"), async (req, res) => {
    const { ids } = await getScope(req.user);
    const filter = req.user.role === "admin" ? {} : { project: { $in: ids } };
    const page = Math.max(1, Math.min(10000, parseInt(req.query.page, 10) || 1));
    const [logs, total] = await Promise.all([
        ActivityLog.find(filter).populate("actor", "name role").sort({ createdAt: -1, _id: -1 }).skip((page - 1) * 25).limit(25).lean(),
        ActivityLog.countDocuments(filter)
    ]);
    res.json({ success: true, logs, total, page });
});
export default router;
