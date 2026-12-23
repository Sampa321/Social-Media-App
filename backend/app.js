
import express from "express";
import { ConnectDB } from "./configs/db.js";
import dotenv from "dotenv";

import authRouter from "./routes/authRoutes.js";
import userRouter from "./routes/userRoutes.js";
import connectionRouter from "./routes/connectionRouter.js";
import postRouter from "./routes/postRouter.js";
import chatRouter from "./routes/chatRouter.js";
import followRouter from "./routes/FollowRoutes.js";
import notificationRouter from "./routes/notificationRoutes.js";

import cookieParser from "cookie-parser";
import cors from "cors";

import { socketAuth } from "./middlewares/socketAuth.js";

import { createServer } from "http";
import { Server } from "socket.io";

dotenv.config();

const app = express();

// Create HTTP server
const httpServer = createServer(app);

// Initialize Socket.IO
const io = new Server(httpServer, {
    cors: {
        origin: process.env.FRONTEND_URL,
        credentials: true,
        methods: ["GET", "POST"]
    }
});


// Add this line
app.set("io", io);

// Authenticate Socket.IO connections
io.use(socketAuth);


const onlineUsers = new Map();


// Socket connection
io.on("connection", (socket) => {
    const userId = socket.user._id.toString();

    console.log("🟢 SOCKET CONNECTED:", userId);

    socket.join(`user_${userId}`);

    if (!onlineUsers.has(userId)) {
        onlineUsers.set(userId, new Set());
    }

    onlineUsers.get(userId).add(socket.id);

    console.log("👥 ONLINE USERS:", Array.from(onlineUsers.keys()));

    socket.emit("getOnlineUsers", Array.from(onlineUsers.keys()));

    socket.broadcast.emit("userOnline", userId);

    socket.on("disconnect", () => {
        const userSockets = onlineUsers.get(userId);

        if (userSockets) {
            userSockets.delete(socket.id);

            if (userSockets.size === 0) {
                onlineUsers.delete(userId);
                io.emit("userOffline", userId);

                console.log("🔴 SOCKET DISCONNECTED:", userId);
            }
        }
    });
});


// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use(
    cors({
        origin: process.env.FRONTEND_URL,
        credentials: true,
        methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
        allowedHeaders: ["Content-Type", "Authorization"]
    })
);

// Health check
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Welcome to Meetly API 🚀"
    });
});

// API routes
app.use("/auth", authRouter);
app.use("/user", userRouter);
app.use("/connection", connectionRouter);
app.use("/post", postRouter);
app.use("/chat", chatRouter);
app.use("/follow", followRouter);
app.use("/notification", notificationRouter);

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "API route not found"
    });
});

// Global error handler
app.use((err, req, res, next) => {
    console.error("Server Error:", err);

    res.status(err.status || 500).json({
        success: false,
        message: err.message || "Internal Server Error"
    });
});

// Start server
const PORT = process.env.PORT || 5000;

ConnectDB()
    .then(() => {
        httpServer.listen(PORT, () => {
            console.log(`🚀 Meetly server running on port ${PORT}`);
            console.log("✅ MongoDB connected successfully");
            console.log("✅ Socket.IO initialized");
        });
    })
    .catch((err) => {
        console.error("❌ MongoDB connection failed:", err);
        process.exit(1);
    });
