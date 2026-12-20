
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import User from "../Models/User.js";

dotenv.config();

export async function auth(req, res, next) {
    try {
        // Read JWT from HTTP-only cookie
        const token = req.cookies?.token;

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Please login to access this API"
            });
        }

        // Read JWT secret
        const secret = process.env.SECRET;

        if (!secret) {
            console.error("JWT SECRET is missing");

            return res.status(500).json({
                success: false,
                message: "Server authentication configuration error"
            });
        }

        // Verify JWT
        const decoded = jwt.verify(token, secret);

        if (!decoded.id) {
            return res.status(401).json({
                success: false,
                message: "Invalid authentication token"
            });
        }

        // Find authenticated user
        const userObj = await User.findById(decoded.id)
            .select("-password");

        if (!userObj) {
            return res.status(401).json({
                success: false,
                message: "User not found. Please login again."
            });
        }

        // Attach user to request
        req.user = userObj;

        next();

    } catch (error) {
        console.error("Authentication error:", error.message);

        if (
            error.name === "JsonWebTokenError" ||
            error.name === "TokenExpiredError"
        ) {
            return res.status(401).json({
                success: false,
                message: "Invalid or expired token. Please login again."
            });
        }

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
}
