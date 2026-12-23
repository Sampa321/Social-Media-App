
import { useState, useEffect } from "react";
import { apiRequest } from "../Service/api";

import { useNavigate } from "react-router-dom";

export default function Notifications() {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState("");

    const navigate = useNavigate();
    async function fetchNotifications() {
        try {
            const data = await apiRequest("/notification");

            if (data.success) {
                setNotifications(data.notifications || []);
            }
        } catch (error) {
            console.error("Notification error:", error);
        } finally {
            setLoading(false);
        }
    }

    async function markAsRead() {
        try {
            await apiRequest("/notification/read", {
                method: "PUT"
            });

            setNotifications(prev =>
                prev.map(notification => ({
                    ...notification,
                    isRead: true
                }))
            );

            window.dispatchEvent(new Event("notificationsUpdated"));
        } catch (error) {
            console.error(error);
        }
    }

    async function handleRequest(notification, action) {
        const connectionId = notification.relatedId;

        if (!connectionId) {
            alert("Connection ID not found!");
            return;
        }

        try {
            setActionLoading(notification._id);

            const endpoint =
                action === "accept"
                    ? "/connection/accept"
                    : "/connection/reject";

            const method =
                action === "accept"
                    ? "PATCH"
                    : "POST";

            const data = await apiRequest(endpoint, {
                method,
                body: JSON.stringify({ connectionId })
            });

            if (!data.success) {
                throw new Error(data.message);
            }

            setNotifications(prev =>
                prev.filter(item => item._id !== notification._id)
            );

            window.dispatchEvent(new Event("notificationsUpdated"));

            alert(
                action === "accept"
                    ? "Friend request accepted!"
                    : "Friend request rejected!"
            );
        } catch (error) {
            // If the request was already accepted/rejected
            // from the Friends page, remove the old notification.
            if (
                error.message?.toLowerCase().includes("connection does not exist")
            ) {
                try {
                    await apiRequest("/notification/delete", {
                        method: "DELETE",
                        body: JSON.stringify({
                            notificationId: notification._id
                        })
                    });

                    setNotifications(prev =>
                        prev.filter(item => item._id !== notification._id)
                    );

                    window.dispatchEvent(
                        new Event("notificationsUpdated")
                    );

                } catch (deleteError) {
                    console.error("Delete stale notification error:", deleteError);
                    alert("Unable to remove old notification!");
                }
            } else {
                alert(error.message || "Something went wrong!");
            }
        } finally {
            setActionLoading("");
        }
    }

    useEffect(() => {
        async function loadNotifications() {
            try {
                const data = await apiRequest("/notification");

                if (data.success) {
                    const allNotifications = data.notifications || [];

                    // Display notifications in the page
                    setNotifications(
                        allNotifications.map(notification => ({
                            ...notification,
                            isRead: true
                        }))
                    );

                    // Update database: mark all as read
                    await apiRequest("/notification/read-all", {
                        method: "PUT"
                    });

                    // Update unread count in Header bell
                    window.dispatchEvent(
                        new Event("notificationsUpdated")
                    );
                }
            } catch (error) {
                console.error("Notification error:", error);
            } finally {
                setLoading(false);
            }
        }

        loadNotifications();
    }, []);


    if (loading) {
        return (
            <p className="text-center mt-10">
                Loading notifications...
            </p>
        );
    }

    return (
        <div className="max-w-2xl mx-auto p-5">
            <h1 className="text-2xl font-bold mb-6">
                Notifications 🔔
            </h1>


            {notifications.length === 0 ? (
                <p className="text-gray-500 text-center">
                    No notifications yet.
                </p>
            ) : (
                <div className="space-y-3">
                    {notifications.map(notification => (
                        <div
                            key={notification._id}
                            className={`p-4 rounded-xl border dark:border-gray-700 ${notification.isRead
                                ? "bg-gray-100 dark:bg-gray-800"
                                : "bg-blue-50 dark:bg-blue-950"
                                }`}
                        >


                            <div
                                className="flex items-center gap-3 cursor-pointer"
                                onClick={() => {
                                    if (!notification.isRead) {
                                        markAsRead(notification._id);
                                    }
                                }}
                            >
                                <img
                                    src={
                                        notification.senderId?.image ||
                                        "https://placehold.co/45"
                                    }
                                    alt="sender Profile"
                                    onClick={() => {
                                        const senderId = notification.senderId?._id;

                                        if (senderId) {
                                            navigate(`/users/${senderId}`);
                                        }
                                    }}
                                    className="w-11 h-11 rounded-full object-cover"
                                />

                                <div className="flex-1">
                                    <p className="font-medium">
                                        {notification.message}
                                    </p>

                                    <p className="text-xs text-gray-500 mt-1">
                                        {new Date(
                                            notification.createdAt
                                        ).toLocaleString()}
                                    </p>
                                </div>

                                {!notification.isRead && (
                                    <span className="w-3 h-3 bg-blue-600 rounded-full" />
                                )}
                            </div>

                            {notification.type === "friend_request" && (
                                <div className="flex gap-3 mt-4">
                                    <button
                                        onClick={() =>
                                            handleRequest(
                                                notification,
                                                "accept"
                                            )
                                        }
                                        disabled={
                                            actionLoading === notification._id
                                        }
                                        className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
                                    >
                                        {actionLoading === notification._id
                                            ? "Please wait..."
                                            : "Confirm"}
                                    </button>

                                    <button
                                        onClick={() =>
                                            handleRequest(
                                                notification,
                                                "reject"
                                            )
                                        }
                                        disabled={
                                            actionLoading === notification._id
                                        }
                                        className="flex-1 bg-red-600 text-white py-2 rounded-lg hover:bg-red-700 disabled:opacity-50"
                                    >
                                        Reject
                                    </button>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
