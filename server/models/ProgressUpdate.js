import mongoose from "mongoose";

const progressUpdateSchema = new mongoose.Schema({

    task: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Task",
        required: true
    },

    updatedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    previousProgress: {
        type: Number,
        required: true,
        min: 0,
        max: 100
    },

    newProgress: {
        type: Number,
        required: true,
        min: 0,
        max: 100
    },

    note: {
        type: String,
        trim: true,
        maxlength: 1000,
        default: ""
    }

}, { timestamps: true });

progressUpdateSchema.index({ task: 1, createdAt: -1 });

export default mongoose.model(
    "ProgressUpdate",
    progressUpdateSchema
);