import mongoose from "mongoose";
const schema = new mongoose.Schema({
    task: { type: mongoose.Schema.Types.ObjectId, ref: "Task", required: true },
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: true, maxlength: 120 },
    mime: { type: String, required: true },
    size: { type: Number, required: true, max: 5 * 1024 * 1024 },
    data: { type: Buffer, required: true, select: false }
}, { timestamps: true });
schema.index({ task: 1, createdAt: -1 });
export default mongoose.model("Attachment", schema);
