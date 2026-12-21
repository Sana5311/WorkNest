import mongoose from "mongoose";
import bcrypt from "bcryptjs";

// Define User Schema
const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, "Name is required"],
        trim: true,
        maxlength: 100
    },

    email: {
        type: String,
        required: [true, "Email is required"],
        unique: true,
        lowercase: true,
        trim: true,
        match: [
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
            "Please enter a valid email"
        ]
    },

    password: {
        type: String,
        required: [true, "Password is required"],
        minlength: 8,
        select: false
    },

    role: {
        type: String,
        enum: ["admin", "manager", "developer"],
        default: "developer"
    },

    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

// Hash password before saving user
userSchema.pre("save", async function() {

    // Hash only when password is new or modified
    if (!this.isModified("password")) {
        return;
    }

    const salt = await bcrypt.genSalt(12);

    this.password = await bcrypt.hash(
        this.password,
        salt
    );
});

// Compare entered password with stored password
userSchema.methods.matchPassword = async function(
    enteredPassword
) {
    return await bcrypt.compare(
        enteredPassword,
        this.password
    );
};

// Create User model
const User = mongoose.model("User", userSchema);

export default User;