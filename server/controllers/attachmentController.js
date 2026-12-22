import Attachment from "../models/Attachment.js";
import { findAccessibleTask } from "./taskController.js";
import { validateAttachment } from "../utils/validateAttachment.js";
import { logActivity } from "../utils/events.js";
import mongoose from "mongoose";

export async function listAttachments(req, res) {
    const { task } = await findAccessibleTask(req.params.id, req.user);
    const attachments = await Attachment.find({ task: task._id }).populate("uploadedBy", "name").sort({ createdAt: -1 }).lean();
    res.json({ success: true, attachments });
}
export async function uploadAttachment(req, res) {
    const { task } = await findAccessibleTask(req.params.id, req.user);
    const metadata = validateAttachment(req.get("X-File-Name"), req.body);
    if (await Attachment.countDocuments({ task: task._id }) >= 10) return res.status(400).json({ message: "Maximum 10 attachments per task" });
    const doc = await Attachment.create({ ...metadata, data: req.body, task: task._id, uploadedBy: req.user._id });
    await logActivity(req.user._id, "attachment.upload", task.project, task._id, `Uploaded ${metadata.name} to "${task.title}"`);
    res.status(201).json({ success: true, message: "Attachment uploaded", attachment: { _id: doc._id, ...metadata } });
}
export async function downloadAttachment(req, res) {
    const { task } = await findAccessibleTask(req.params.id, req.user);
    if (!mongoose.isObjectIdOrHexString(req.params.fileId)) return res.status(400).json({ message: "Invalid attachment ID" });
    const doc = await Attachment.findOne({ _id: req.params.fileId, task: task._id }).select("+data");
    if (!doc) return res.status(404).json({ message: "Attachment not found" });
    res.set("Cache-Control", "private, no-store");
    // Force download, never serve user uploads as executable inline content.
    res.attachment(doc.name).type("application/octet-stream").send(Buffer.from(doc.data));
}
export async function deleteAttachment(req, res) {
    const { task } = await findAccessibleTask(req.params.id, req.user);
    const doc = await Attachment.findOne({ _id: req.params.fileId, task: task._id });
    if (!doc) return res.status(404).json({ message: "Attachment not found" });
    if (req.user.role === "developer" && String(doc.uploadedBy) !== String(req.user._id)) return res.status(403).json({ message: "Only the uploader or project manager may delete this attachment" });
    await doc.deleteOne();
    await logActivity(req.user._id, "attachment.delete", task.project, task._id, `Deleted attachment "${doc.name}"`);
    res.json({ success: true, message: "Attachment deleted" });
}
