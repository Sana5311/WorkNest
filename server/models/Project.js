import mongoose from "mongoose";

const projectSchema = new mongoose.Schema({
        // Project name
        name: {
            type: String,
            required: [true, "Project name is required"],
            trim: true,
            maxlength: 150
        },

        // Project description
        description: {
            type: String,
            required: [true, "Description is required"],
            trim: true,
            maxlength: 2000
        },

        // Administrator who created the project
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        // Assigned project manager
        manager: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        // Assigned developers
        teamMembers: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        }],

        // Project starting date
        startDate: {
            type: Date,
            default: Date.now
        },

        // Project submission deadline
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

        // Current project status
        status: {
            type: String,
            enum: [
                "Not Started",
                "In Progress",
                "On Hold",
                "Completed"
            ],
            default: "Not Started"
        },

        // Project priority
        priority: {
            type: String,
            enum: ["Low", "Medium", "High"],
            default: "Medium"
        },

        // Project completion percentage
        progress: {
            type: Number,
            default: 0,
            min: 0,
            max: 100
        }
    },

    {
        timestamps: true
    }
);

// Indexes for faster searching and filtering
projectSchema.index({ manager: 1 });
projectSchema.index({ teamMembers: 1 });
projectSchema.index({ status: 1, deadline: 1 });

const Project = mongoose.model("Project", projectSchema);

export default Project;