import mongoose from "mongoose";
const schema = new mongoose.Schema({
    recipient: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    type: { type: String, enum: ["assignment", "review", "approval", "rejection", "deadline"], required: true },
    message: { type: String, required: true, maxlength: 500 },
    task: { type: mongoose.Schema.Types.ObjectId, ref: "Task" },
    read: { type: Boolean, default: false },
    dedupeKey: String
}, { timestamps: true });
schema.index({ recipient: 1, read: 1, createdAt: -1 });
schema.index({ dedupeKey: 1 }, { unique: true, sparse: true });
export default mongoose.model("Notification", schema);
