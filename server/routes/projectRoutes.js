import express from "express";

import {
    createProject,
    getProjects,
    getProjectById,
    updateProject,
    deleteProject
} from "../controllers/projectController.js";

import {
    protect,
    authorize
} from "../middleware/authMiddleware.js";

const router = express.Router();

// All project routes require login
router.use(protect);

// Create project - Admin only
router.post(
    "/",
    authorize("admin"),
    createProject
);

// Get accessible projects - All roles
router.get(
    "/",
    authorize("admin", "manager", "developer"),
    getProjects
);

// Get single project
router.get(
    "/:id",
    authorize("admin", "manager", "developer"),
    getProjectById
);

// Update project - Admin and assigned manager
router.put(
    "/:id",
    authorize("admin", "manager"),
    updateProject
);

// Delete project - Admin only
router.delete(
    "/:id",
    authorize("admin"),
    deleteProject
);

export default router;