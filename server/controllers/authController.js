import User from "../models/User.js";
import generateToken from "../utils/generateToken.js";

// 1. Register a new user
export const registerUser = async(req, res, next) => {
    try {
        const { name, email, password } = req.body || {};

        // Validate input
        if (
            typeof name !== "string" ||
            typeof email !== "string" ||
            typeof password !== "string" ||
            !name.trim() ||
            !email.trim()
        ) {
            return res.status(400).json({
                message: "Please fill all required fields"
            });
        }

        // Validate password length
        if (
            password.length < 8 ||
            Buffer.byteLength(password, "utf8") > 72
        ) {
            return res.status(400).json({
                message: "Password must be at least 8 characters and at most 72 bytes"
            });
        }

        // Normalize email
        const normalizedEmail = email.trim().toLowerCase();

        // Check if user already exists
        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                message: "User already exists"
            });
        }

        // Create new user
        const user = await User.create({
            name,
            email: normalizedEmail,
            password,
            role: "developer"
        });

        // Send response with JWT token
        res.status(201).json({
            message: "Registration successful",
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            },
            token: generateToken(user._id)
        });

    } catch (error) {
        next(error);
    }
};


// 2. Login user
export const loginUser = async(req, res, next) => {
    try {
        const { email, password } = req.body || {};

        // Validate input
        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password ||
            Buffer.byteLength(password, "utf8") > 72
        ) {
            return res.status(400).json({
                message: "Please provide valid email and password"
            });
        }

        // Find user and include hashed password
        const user = await User.findOne({
            email: email.trim().toLowerCase()
        }).select("+password");

        // Verify email and password
        if (!user || !(await user.matchPassword(password))) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        // Check whether account is active
        if (!user.isActive) {
            return res.status(403).json({
                message: "Your account is inactive"
            });
        }

        // Send user details and token
        res.status(200).json({
            message: "Login successful",
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            },
            token: generateToken(user._id)
        });

    } catch (error) {
        next(error);
    }
};


// 3. Get logged-in user profile
export const getMe = async(req, res, next) => {
    try {
        res.status(200).json({
            user: req.user
        });

    } catch (error) {
        next(error);
    }
};