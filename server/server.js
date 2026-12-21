import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import helmet from "helmet";
import userRoutes from "./routes/userRoutes.js";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import projectRoutes from "./routes/projectRoutes.js";
import {
    notFound,
    errorHandler
} from "./middleware/errorMiddleware.js";

// Load environment variables
dotenv.config();

// Validate required environment variables
if (!process.env.MONGO_URI || !process.env.JWT_SECRET) {
    console.error("Required environment variables are missing");
    process.exit(1);
}

// Create Express application
const app = express();

// Security middleware
app.use(helmet());

// Configure CORS
app.use(cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173"
}));

// Parse JSON request bodies
app.use(express.json({ limit: "100kb" }));
// Temporary debugging middleware
app.use((req, res, next) => {
    console.log("Request Method:", req.method);
    console.log("Request URL:", req.originalUrl);
    next();
});
// Home route
app.get("/", (req, res) => {
    res.send("ProjectFlow Backend is Running!");
});

// Health check API
app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Backend is running successfully"
    });
});

// Authentication routes
// API routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/projects", projectRoutes);

// Error-handling middleware
app.use(notFound);
app.use(errorHandler);


// Set server port
const PORT = process.env.PORT || 5000;

// Connect to MongoDB
await connectDB();

// Start Express server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});