import express from "express";
import { rateLimit } from "express-rate-limit";
import {
    registerUser,
    loginUser,
    getMe
} from "../controllers/authController.js";

import {
    protect,
    authorize
} from "../middleware/authMiddleware.js";

// Create Express router
const router = express.Router();

// Limit repeated login and registration attempts
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 30,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        message: "Too many attempts. Please try again later."
    }
});

// Public routes
router.post("/register", authLimiter, registerUser);
router.post("/login", authLimiter, loginUser);

// Protected profile route
router.get("/me", protect, getMe);

// Admin-only test route
router.get("/admin", protect, authorize("admin"), (req, res) => {
    res.status(200).json({
        message: "Welcome to Admin Dashboard"
    });
});

// Manager-only test route
router.get("/manager", protect, authorize("manager"), (req, res) => {
    res.status(200).json({
        message: "Welcome to Manager Dashboard"
    });
});

// Developer-only test route
router.get("/developer", protect, authorize("developer"), (req, res) => {
    res.status(200).json({
        message: "Welcome to Developer Dashboard"
    });
});

export default router;