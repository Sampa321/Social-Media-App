
import Notification from "../Models/Notification.js";

// Get all notifications for logged-in user
export const getNotifications = async (req, res) => {
    try {
        const notifications = await Notification.find({
            receiverId: req.user._id
        })
            .populate("senderId", "name image")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            notifications
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Mark notification as read
export const markNotificationRead = async (req, res) => {
    try {
        const { notificationId } = req.body;

        const notification = await Notification.findOneAndUpdate(
            {
                _id: notificationId,
                receiverId: req.user._id
            },
            { isRead: true },
            { new: true }
        );

        if (!notification) {
            return res.status(404).json({
                success: false,
                message: "Notification not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Notification marked as read",
            notification
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Delete notification
export const deleteNotification = async (req, res) => {
    try {
        const { notificationId } = req.body;

        const notification = await Notification.findOneAndDelete({
            _id: notificationId,
            receiverId: req.user._id
        });

        if (!notification) {
            return res.status(404).json({
                success: false,
                message: "Notification not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Notification deleted successfully"
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};



// read-all unread notification
export const markAllNotificationsRead = async (req, res) => {
    try {
        await Notification.updateMany(
            { receiverId: req.user._id, isRead: false },
            { $set: { isRead: true } }
        );

        res.status(200).json({
            success: true
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}