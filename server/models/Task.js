import mongoose from "mongoose";

const taskSchema = new mongoose.Schema({

    // Task information
    title: {
        type: String,
        required: [true, "Task title is required"],
        trim: true,
        maxlength: 150
    },

    description: {
        type: String,
        required: [true, "Task description is required"],
        trim: true,
        maxlength: 2000
    },

    // Associated project
    project: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Project",
        required: true
    },

    // Developer assigned to the task
    assignedTo: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    // Admin or manager who created the task
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    // Task priority
    priority: {
        type: String,
        enum: ["Low", "Medium", "High"],
        default: "Medium"
    },

    // Task workflow
    status: {
        type: String,
        enum: [
            "To Do",
            "In Progress",
            "Review",
            "Completed"
        ],
        default: "To Do"
    },

    // Task dates
    startDate: {
        type: Date,
        required: true,
        default: Date.now
    },

    deadline: {
        type: Date,
        required: [true, "Deadline is required"],
        validate: {
            validator: function(value) {
                return value >= this.startDate;
            },
            message: "Deadline cannot be before start date"
        }
    },

    // Task completion percentage
    progress: {
        type: Number,
        default: 0,
        min: 0,
        max: 100
    },

    // Task submission information
    submittedAt: {
        type: Date,
        default: null
    },

    // Admin or manager who reviewed the task
    reviewedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null
    },

    reviewedAt: {
        type: Date,
        default: null
    },

    // Approval or rejection feedback
    reviewFeedback: {
        type: String,
        trim: true,
        maxlength: 1000,
        default: ""
    },

    completedAt: {
        type: Date,
        default: null
    }

}, {
    timestamps: true
});

// Indexes for faster searching
taskSchema.index({ project: 1 });
taskSchema.index({ assignedTo: 1 });
taskSchema.index({ status: 1, deadline: 1 });

const Task = mongoose.model("Task", taskSchema);

export default Task;