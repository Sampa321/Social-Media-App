import Message from "../Models/Message.js";
import User from "../Models/User.js";
import cloudinary from "../configs/cloudinary.js";
import { Readable } from "stream";

// Upload file to Cloudinary
function uploadToCloudinary(file) {
    return new Promise((resolve, reject) => {
        let resourceType = "raw";

        if (file.mimetype.startsWith("image/")) {
            resourceType = "image";
        } else if (file.mimetype.startsWith("video/")) {
            resourceType = "video";
        }

        const uploadStream = cloudinary.uploader.upload_stream(
            {
                folder: "meetly-chat",
                resource_type: resourceType,
                timeout: 120000
            },
            (error, result) => {
                if (error) {
                    return reject(error);
                }

                resolve(result);
            }
        );

        Readable.from(file.buffer).pipe(uploadStream);
    });
}


// Send a message
export async function sendMessage(req, res) {
    try {
        const senderId = req.user._id;
        const { receiverId, text } = req.body || {};

        const trimmedText = text?.trim() || "";

        console.log("Receiver:", receiverId);
        console.log("Text:", trimmedText);
        console.log("File:", req.file?.originalname);

        if (!receiverId || (!trimmedText && !req.file)) {
            return res.status(400).json({
                success: false,
                message: "Receiver ID and message text or media are required!"
            });
        }

        if (senderId.toString() === receiverId.toString()) {
            return res.status(400).json({
                success: false,
                message: "You cannot message yourself!"
            });
        }

        const receiver = await User.findById(receiverId);

        if (!receiver) {
            return res.status(404).json({
                success: false,
                message: "Receiver not found!"
            });
        }

        let media = undefined;

        // Upload file to Cloudinary
        if (req.file) {
            const result = await uploadToCloudinary(req.file);

            const mediaType = req.file.mimetype.startsWith("image/")
                ? "image"
                : req.file.mimetype.startsWith("video/")
                    ? "video"
                    : "file";

            media = {
                url: result.secure_url,
                type: mediaType,
                name: req.file.originalname
            };
        }

        // Save message
        const newMessage = await Message.create({
            senderId,
            receiverId,
            text: trimmedText,
            media
        });

        // Emit real-time message
        const io = req.app.get("io");

        if (io) {
            io.to(`user_${receiverId.toString()}`).emit(
                "receiveMessage",
                newMessage
            );
        }

        return res.status(201).json({
            success: true,
            message: "Message sent successfully!",
            data: newMessage
        });

    } catch (error) {
        console.error("Send message error:", error);

        return res.status(500).json({
            success: false,
            message: error.message || "Internal server error!"
        });
    }
}

// Get conversation messages
export async function getMessages(req, res) {
    try {
        const currentUserId = req.user._id;
        const { userId } = req.params;

        if (!userId) {
            return res.status(400).json({
                success: false,
                message: "User ID is required!"
            });
        }

        if (currentUserId.toString() === userId) {
            return res.status(400).json({
                success: false,
                message: "Invalid conversation!"
            });
        }

        const otherUser = await User.findById(userId);

        if (!otherUser) {
            return res.status(404).json({
                success: false,
                message: "User not found!"
            });
        }

        const messages = await Message.find({
            $or: [
                { senderId: currentUserId, receiverId: userId },
                { senderId: userId, receiverId: currentUserId }
            ]
        }).sort({ createdAt: 1 });

        return res.status(200).json({
            success: true,
            message: "Messages fetched successfully!",
            data: messages
        });

    } catch (error) {
        console.error("Get messages error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error!"
        });
    }
}
