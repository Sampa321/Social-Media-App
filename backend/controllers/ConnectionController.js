
import mongoose from "mongoose";
import Connection from "../Models/Connection.js";
import User from "../Models/User.js";

// 1. Send connection request
export async function sendConnection(req, res) {
    try {
        const fromUserId = req.user._id;
        const { toUserId } = req.body;

        if (!mongoose.isValidObjectId(toUserId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID"
            });
        }

        if (fromUserId.toString() === toUserId.toString()) {
            return res.status(400).json({
                success: false,
                message: "You cannot send a request to yourself!"
            });
        }

        const destinationUser = await User.findById(toUserId);

        if (!destinationUser) {
            return res.status(404).json({
                success: false,
                message: "Target user does not exist!"
            });
        }

        const existConnection = await Connection.findOne({
            $or: [
                { fromUserId, toUserId },
                { fromUserId: toUserId, toUserId: fromUserId }
            ]
        });

        if (existConnection) {
            return res.status(409).json({
                success: false,
                message: "Connection request already exists"
            });
        }

        const connectionObj = await Connection.create({
            fromUserId,
            toUserId,
            status: "pending"
        });

        return res.status(201).json({
            success: true,
            message: "Connection request sent!",
            connection: connectionObj
        });

    } catch (error) {
        console.error("Send connection error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
}


// 2. Get sent connection requests
export async function getSentRequests(req, res) {
    try {
        const requests = await Connection.find({
            fromUserId: req.user._id,
            status: "pending"
        })
        .populate("toUserId", "name username email image bio city");

        return res.status(200).json({
            success: true,
            message: "Sent requests fetched successfully",
            requests
        });

    } catch (error) {
        console.error("Get sent requests error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
}


// 3. Accept connection request
export async function acceptConnection(req, res) {
    try {
        const { connectionId } = req.body;

        if (!mongoose.isValidObjectId(connectionId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid connection ID"
            });
        }

        const connection = await Connection.findById(connectionId);

        if (!connection) {
            return res.status(404).json({
                success: false,
                message: "Connection does not exist!"
            });
        }

        if (!connection.toUserId.equals(req.user._id)) {
            return res.status(403).json({
                success: false,
                message: "You cannot accept this request!"
            });
        }

        if (connection.status !== "pending") {
            return res.status(400).json({
                success: false,
                message: "This request has already been processed"
            });
        }

        connection.status = "accepted";
        await connection.save();

        return res.status(200).json({
            success: true,
            message: "Connection accepted!",
            connection
        });

    } catch (error) {
        console.error("Accept connection error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
}


// 4. Reject connection request
export async function rejectConnection(req, res) {
    try {
        const { connectionId } = req.body;

        if (!mongoose.isValidObjectId(connectionId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid connection ID"
            });
        }

        const connection = await Connection.findById(connectionId);

        if (!connection) {
            return res.status(404).json({
                success: false,
                message: "Connection does not exist!"
            });
        }

        if (!connection.toUserId.equals(req.user._id)) {
            return res.status(403).json({
                success: false,
                message: "You cannot reject this request!"
            });
        }

        if (connection.status !== "pending") {
            return res.status(400).json({
                success: false,
                message: "This request has already been processed"
            });
        }

        await Connection.findByIdAndDelete(connectionId);

        return res.status(200).json({
            success: true,
            message: "Connection request rejected!"
        });

    } catch (error) {
        console.error("Reject connection error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
}


// 5. Get all received pending requests
export async function getAllConnectionRequest(req, res) {
    try {
        const connections = await Connection.find({
            toUserId: req.user._id,
            status: "pending"
        })
        .populate("fromUserId", "name username email image bio city");

        return res.status(200).json({
            success: true,
            message: "All connection requests fetched",
            requests: connections
        });

    } catch (error) {
        console.error("Get connection requests error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
}


// 6. Get accepted friends
export async function getFriends(req, res) {
    try {
        const connections = await Connection.find({
            $or: [
                { fromUserId: req.user._id },
                { toUserId: req.user._id }
            ],
            status: "accepted"
        })
        .populate("fromUserId", "name username email image bio city")
        .populate("toUserId", "name username email image bio city");

        return res.status(200).json({
            success: true,
            message: "All friends fetched successfully",
            friends: connections
        });

    } catch (error) {
        console.error("Get friends error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
}


// 7. Get friend suggestions
export async function friendSuggestions(req, res) {
    try {
        const connections = await Connection.find({
            $or: [
                { fromUserId: req.user._id },
                { toUserId: req.user._id }
            ]
        }).select("fromUserId toUserId");

        const excludedUsers = new Set();

        excludedUsers.add(req.user._id.toString());

        for (const conn of connections) {
            excludedUsers.add(conn.fromUserId.toString());
            excludedUsers.add(conn.toUserId.toString());
        }

        const suggestions = await User.find({
            _id: { $nin: [...excludedUsers] }
        })
        .select("-password")
        .limit(10);

        return res.status(200).json({
            success: true,
            message: "Suggestions fetched successfully!",
            suggestions
        });

    } catch (error) {
        console.error("Friend suggestions error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
}
