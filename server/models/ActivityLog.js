import mongoose from "mongoose";
const schema = new mongoose.Schema({
    actor: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    action: { type: String, required: true },
    project: { type: mongoose.Schema.Types.ObjectId, ref: "Project" },
    task: { type: mongoose.Schema.Types.ObjectId, ref: "Task" },
    description: { type: String, required: true, maxlength: 500 }
}, { timestamps: true });
schema.index({ createdAt: -1 });
schema.index({ project: 1, createdAt: -1 });
export default mongoose.model("ActivityLog", schema);
