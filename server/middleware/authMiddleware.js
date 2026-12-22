import jwt from "jsonwebtoken";
import User from "../models/User.js";

// 1. Protect routes using JWT
export const protect = async(req, res, next) => {
    try {
        let token;

        // Extract token from Authorization header
        if (
            req.headers.authorization &&
            req.headers.authorization.startsWith("Bearer ")
        ) {
            token = req.headers.authorization.split(" ")[1];
        }

        // Check if token exists
        if (!token) {
            return res.status(401).json({
                message: "Not authorized, no token"
            });
        }

        // Verify JWT token
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET, { algorithms: ["HS256"] }
        );

        // Find authenticated user
        const user = await User.findById(decoded.id)
            .select("-password");

        // Check whether user exists and is active
        if (!user || !user.isActive) {
            return res.status(401).json({
                message: "User not found or inactive"
            });
        }

        // Attach user to request
        req.user = user;

        // Continue to next middleware or controller
        next();

    } catch (error) {
        if (
            error.name === "JsonWebTokenError" ||
            error.name === "TokenExpiredError" ||
            error.name === "NotBeforeError"
        ) {
            return res.status(401).json({
                message: "Invalid or expired token"
            });
        }

        next(error);
    }
};


// 2. Role-based authorization
export const authorize = (...roles) => {
    return (req, res, next) => {

        // Check if user is authenticated
        if (!req.user) {
            return res.status(401).json({
                message: "Authentication required"
            });
        }

        // Check whether user has required role
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({
                message: "You do not have permission to access this resource"
            });
        }

        next();
    };
};