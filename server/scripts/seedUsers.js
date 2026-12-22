import dotenv from "dotenv";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import User from "../models/User.js";

// Load environment variables
dotenv.config();

// Demo user details
const demoUsers = [{
        name: "Admin User",
        email: "admin@projectflow.demo",
        password: process.env.DEMO_ADMIN_PASSWORD,
        role: "admin"
    },
    {
        name: "Project Manager",
        email: "manager@projectflow.demo",
        password: process.env.DEMO_MANAGER_PASSWORD,
        role: "manager"
    },
    {
        name: "Developer User",
        email: "developer@projectflow.demo",
        password: process.env.DEMO_DEVELOPER_PASSWORD,
        role: "developer"
    }
];

// Create demo accounts
const seedUsers = async() => {
    try {
        // Validate demo passwords
        for (const user of demoUsers) {
            if (!user.password ||
                user.password.startsWith("CHOOSE_A_STRONG_") ||
                user.password.length < 8 ||
                Buffer.byteLength(user.password, "utf8") > 72
            ) {
                throw new Error(
                    `Invalid demo password for ${user.role}`
                );
            }
        }

        // Connect to MongoDB
        await connectDB();

        for (const user of demoUsers) {

            // Check whether account already exists
            const existingUser = await User.findOne({
                email: user.email
            });

            if (existingUser) {
                console.log(
                    `User already exists: ${user.email}`
                );
                continue;
            }

            // Create user with assigned role
            await User.create(user);

            console.log(
                `Created ${user.role}: ${user.email}`
            );
        }

        console.log("Demo user seeding completed!");

    } catch (error) {
        console.error("Seeding failed:", error.message);
        process.exitCode = 1;

    } finally {
        await mongoose.disconnect();
    }
};

seedUsers();