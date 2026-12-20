
import Message from "../Models/Message.js";
import User from "../Models/User.js";

// Send a message
export async function sendMessage(req, res) {
    try {
        const senderId = req.user._id;
        const { receiverId, text } = req.body;

        if (!receiverId || !text?.trim()) {
            return res.status(400).json({
                success: false,
                message: "Receiver ID and message are required!"
            });
        }

        if (senderId.toString() === receiverId) {
            return res.status(400).json({
                success: false,
                message: "You cannot send a message to yourself!"
            });
        }

        const receiver = await User.findById(receiverId);

        if (!receiver) {
            return res.status(404).json({
                success: false,
                message: "Receiver not found!"
            });
        }

        const newMessage = await Message.create({
            senderId,
            receiverId,
            text: text.trim()
        });


        // Get Socket.IO instance
const io = req.app.get("io");

// Send message to receiver's private room
io.to(`user_${receiverId}`).emit("receiveMessage", newMessage);

        return res.status(201).json({
            success: true,
            message: "Message sent successfully!",
            data: newMessage
        });

    } catch (error) {
        console.error("Send message error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error!"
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
