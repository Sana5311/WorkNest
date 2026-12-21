import mongoose from "mongoose";

// Function to connect MongoDB
const connectDB = async() => {
    try {
        // Check whether connection string exists
        if (!process.env.MONGO_URI) {
            throw new Error("MONGO_URI is missing");
        }

        // Connect to MongoDB Atlas
        const conn = await mongoose.connect(process.env.MONGO_URI);

        console.log(`MongoDB Connected: ${conn.connection.host}`);
        console.log(`Database Name: ${conn.connection.name}`);

    } catch (error) {
        console.error(`MongoDB Connection Error: ${error.message}`);

        // Stop the application if connection fails
        process.exit(1);
    }
};

export default connectDB;