
import express from "express";

import {
    getNotifications,
    markNotificationRead,
    deleteNotification,
    markAllNotificationsRead
} from "../controllers/notificationController.js";

import { auth } from "../middlewares/auth.js";

const notificationRouter = express.Router();

// Get all notifications
notificationRouter.get("/", auth, getNotifications);

// Mark notification as read
notificationRouter.put("/read", auth, markNotificationRead);

// Delete notification
notificationRouter.delete("/delete", auth, deleteNotification);

notificationRouter.put("/read-all", auth, markAllNotificationsRead);
export default notificationRouter;
