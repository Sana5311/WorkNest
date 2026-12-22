import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import helmet from "helmet";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "node:http";
import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import User from "./models/User.js";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import projectRoutes from "./routes/projectRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";
import workspaceRoutes from "./routes/workspaceRoutes.js";
import { notFound, errorHandler } from "./middleware/errorMiddleware.js";
import { bindEvents, sendDeadlineReminders } from "./utils/events.js";

dotenv.config();
if (!process.env.MONGO_URI || !process.env.JWT_SECRET) {
    console.error("MONGO_URI and JWT_SECRET are required");
    process.exit(1);
}
const app = express();
const httpServer = createServer(app);
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173").split(",").map(url => url.trim().replace(/\/$/, ""));
const corsOptions = { origin: (origin, callback) => callback(null, !origin || allowedOrigins.includes(origin)) };
if (process.env.TRUST_PROXY === "1") app.set("trust proxy", 1);
app.use(helmet());
app.use(cors(corsOptions));
app.use(express.json({ limit: "100kb" }));
if (process.env.SERVE_CLIENT !== "true") app.get("/", (req, res) => res.send("WorkNest Backend is running"));
app.get("/api/health", (req, res) => res.json({ success: true, message: "Backend is running successfully" }));
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/workspace", workspaceRoutes);
if (process.env.SERVE_CLIENT === "true") {
    const clientDist = fileURLToPath(new URL("../client/dist/", import.meta.url));
    app.use(express.static(clientDist));
    app.get("/{*rest}", (req, res, next) => {
        if (req.path.startsWith("/api/") || req.path.startsWith("/socket.io/")) return next();
        res.sendFile(path.join(clientDist, "index.html"));
    });
}
app.use(notFound);
app.use(errorHandler);

// Authenticate the socket independently. Room names are assigned by the server.
const io = new Server(httpServer, { cors: corsOptions,
    allowRequest: (req, callback) => callback(null, !req.headers.origin || allowedOrigins.includes(req.headers.origin)) });
io.use(async (socket, next) => {
    try {
        const decoded = jwt.verify(socket.handshake.auth?.token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
        const user = await User.findById(decoded.id).select("isActive");
        if (!user?.isActive) return next(new Error("Unauthorized"));
        socket.data.userId = String(user._id);
        socket.data.exp = decoded.exp;
        next();
    } catch { next(new Error("Unauthorized")); }
});
io.on("connection", socket => {
    socket.join("user:" + socket.data.userId);
    const expires = (socket.data.exp * 1000) - Date.now();
    const timer = setTimeout(() => socket.disconnect(true), Math.max(0, Math.min(expires, 2147483647)));
    socket.on("disconnect", () => clearTimeout(timer));
});
bindEvents(io);

await connectDB();
const PORT = process.env.PORT || 5000;
httpServer.listen(PORT, "0.0.0.0", () => console.log(`Server running on http://localhost:${PORT}`));
let reminderRunning = false;
const remind = async () => {
    if (reminderRunning) return;
    reminderRunning = true;
    try { await sendDeadlineReminders(); }
    catch (error) { console.error("Reminder job failed:", error.name); }
    finally { reminderRunning = false; }
};
void remind();
setInterval(remind, 60 * 60 * 1000).unref();
