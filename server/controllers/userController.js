import User from "../models/User.js";

// Get all users (Admin only)
export const getUsers = async(req, res, next) => {
    try {
        const users = await User.find()
            .select("-password")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: users.length,
            users
        });

    } catch (error) {
        next(error);
    }
};

// Get all active project managers
export const getManagers = async(req, res, next) => {
    try {
        const managers = await User.find({
                role: "manager",
                isActive: true
            })
            .select("_id name email role")
            .sort({ name: 1 });

        res.status(200).json({
            success: true,
            count: managers.length,
            managers
        });

    } catch (error) {
        next(error);
    }
};

// Get all active developers
export const getDevelopers = async(req, res, next) => {
    try {
        const developers = await User.find({
                role: "developer",
                isActive: true
            })
            .select("_id name email role")
            .sort({ name: 1 });

        res.status(200).json({
            success: true,
            count: developers.length,
            developers
        });

    } catch (error) {
        next(error);
    }
};