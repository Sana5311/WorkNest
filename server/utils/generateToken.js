import jwt from "jsonwebtoken";

// Function to generate JWT token
const generateToken = (id) => {

    return jwt.sign({ id },
        process.env.JWT_SECRET, {
            expiresIn: process.env.JWT_EXPIRE || "1d"
        }
    );
};

export default generateToken;