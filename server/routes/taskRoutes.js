import express from "express";
import { listAttachments, uploadAttachment, downloadAttachment, deleteAttachment } from "../controllers/attachmentController.js";

import {
    protect,
    authorize
} from "../middleware/authMiddleware.js";

import {
    createTask,
    getTasks,
    getTaskById,
    updateTask,
    deleteTask,
    startTask,
    updateTaskProgress,
    submitTask,
    reviewTask,
    addComment,
    getComments,
    getProgressHistory
} from "../controllers/taskController.js";

const router = express.Router();
router.use(protect);

// CRUD routes
router.post(
    "/",
    authorize("admin", "manager"),
    createTask
);

router.get("/", getTasks);

router.get("/:id", getTaskById);

router.put(
    "/:id",
    authorize("admin", "manager"),
    updateTask
);

router.delete(
    "/:id",
    authorize("admin", "manager"),
    deleteTask
);

// Developer workflow
router.patch(
    "/:id/start",
    authorize("developer"),
    startTask
);

router.patch(
    "/:id/progress",
    authorize("developer"),
    updateTaskProgress
);

router.patch(
    "/:id/submit",
    authorize("developer"),
    submitTask
);

// Manager and admin review
router.patch(
    "/:id/review",
    authorize("admin", "manager"),
    reviewTask
);

// Comments
router.post("/:id/comments", addComment);

router.get("/:id/comments", getComments);

// Progress history
router.get("/:id/progress-history", getProgressHistory);

router.get("/:id/attachments", listAttachments);
router.post("/:id/attachments", express.raw({ type: "application/octet-stream", limit: "5mb" }), uploadAttachment);
router.get("/:id/attachments/:fileId", downloadAttachment);
router.delete("/:id/attachments/:fileId", deleteAttachment);

export default router;