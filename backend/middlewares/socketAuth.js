
import jwt from "jsonwebtoken";
import User from "../Models/User.js";

export async function socketAuth(socket, next) {
    try {
        // Read JWT from browser cookie
        const cookies = socket.handshake.headers.cookie || "";

        const tokenCookie = cookies
            .split("; ")
            .find((cookie) => cookie.startsWith("token="));

        if (!tokenCookie) {
            return next(new Error("Authentication required"));
        }

        const token = decodeURIComponent(
            tokenCookie.substring("token=".length)
        );

        // Verify JWT
        const decoded = jwt.verify(token, process.env.SECRET);

        if (!decoded.id) {
            return next(new Error("Invalid authentication token"));
        }

        // Find user
        const userObj = await User.findById(decoded.id)
            .select("-password");

        if (!userObj) {
            return next(new Error("User not found"));
        }

        // Attach authenticated user
        socket.user = userObj;

        next();

    } catch (error) {
        console.error("Socket authentication error:", error.message);
        next(new Error("Invalid or expired token"));
    }
}
