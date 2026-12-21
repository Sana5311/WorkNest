// Handle routes that do not exist
export const notFound = (req, res, next) => {
    const error = new Error(`Route not found: ${req.originalUrl}`);

    error.status = 404;

    next(error);
};


// Centralized error-handling middleware
export const errorHandler = (err, req, res, next) => {

    // Delegate if response has already started
    if (res.headersSent) {
        return next(err);
    }

    let statusCode = err.statusCode || err.status || 500;
    let message = err.message || "Internal server error";

    // Mongoose validation error
    if (err.name === "ValidationError") {
        statusCode = 400;

        message = Object.values(err.errors)
            .map((error) => error.message)
            .join(", ");
    }

    // MongoDB duplicate value error
    else if (err.code === 11000) {
        statusCode = 409;
        message = "A record with this value already exists";
    }

    // Invalid MongoDB ObjectId
    else if (err.name === "CastError") {
        statusCode = 400;
        message = "Invalid resource ID";
    }

    // Prevent exposure of internal server details
    if (statusCode >= 500) {
        console.error(err.name, "Internal server error");
        message = "Internal server error";
    }

    // Send error response
    res.status(statusCode).json({
        success: false,
        message
    });
};