import express from "express";

import {
    getUsers,
    getManagers,
    getDevelopers
} from "../controllers/userController.js";

import {
    protect,
    authorize
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Authentication required
router.use(protect);

// Admin can view all users
router.get("/", authorize("admin"), getUsers);

// Admin can view managers
router.get("/managers", authorize("admin"), getManagers);

// Admin and manager can view developers
router.get(
    "/developers",
    authorize("admin", "manager"),
    getDevelopers
);

export default router;