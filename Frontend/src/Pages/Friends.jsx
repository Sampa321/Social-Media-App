
import React, { useEffect, useState } from "react";
import { apiRequest } from "../Service/api";
import {
    Users,
    UserPlus,
    UserCheck,
    UserX,
    Search,
    LoaderCircle
} from "lucide-react";
import { Link } from "react-router-dom";
import { useNavigate } from "react-router-dom";

export default function Friends() {
    const [suggestions, setSuggestions] = useState([]);
    const [requests, setRequests] = useState([]);
    const [friends, setFriends] = useState([]);
    const [currentUserId, setCurrentUserId] = useState("");
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [error, setError] = useState("");
    const [actionLoading, setActionLoading] = useState("");
    const [confirmUser, setConfirmUser] = useState(null);
    const [sentRequests, setSentRequests] = useState([]);

    const navigate = useNavigate();

    // Fetch all friend-related data
    async function fetchFriendsData() {
        try {
            setLoading(true);
            setError("");

            const profileData = await apiRequest("/user/profile");

            if (profileData.success) {
                setCurrentUserId(profileData.user._id);
            }

            const [suggestionData, requestData, friendData, sendRequestsData] =
                await Promise.all([
                    apiRequest("/connection/friends-suggestion"),
                    apiRequest("/connection/all-request"),
                    apiRequest("/connection/friends"),
                    apiRequest("/connection/send-requests")
                ]);

            if (suggestionData.success) {
                setSuggestions(suggestionData.suggestions || []);
            }

            if (requestData.success) {
                setRequests(requestData.requests || []);
            }

            if (friendData.success) {
                setFriends(friendData.friends || []);
            }

            if (sendRequestsData.success) {
                setSentRequests(sendRequestsData.requests || []);
            }

        } catch (error) {
            console.error("Fetch friends error:", error);
            setError(error.message || "Failed to load friends");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        fetchFriendsData();
    }, []);

    // Send friend request
    async function handleSendRequest(userId) {
        try {
            setActionLoading(userId);

            const data = await apiRequest("/connection/send", {
                method: "POST",
                body: JSON.stringify({ toUserId: userId })
            });

            if (!data.success) {
                throw new Error(data.message);
            }

            await fetchFriendsData();

        } catch (error) {
            alert(error.message);
        } finally {
            setActionLoading("");
        }
    }

    // Accept friend request
    async function handleAccept(connectionId) {
        try {
            setActionLoading(connectionId);

            const data = await apiRequest("/connection/accept", {
                method: "PATCH",
                body: JSON.stringify({ connectionId })
            });

            if (!data.success) {
                throw new Error(data.message);
            }

            alert(data.message);
            await fetchFriendsData();

        } catch (error) {
            alert(error.message);
        } finally {
            setActionLoading("");
        }
    }

    // Reject friend request
    async function handleReject(connectionId) {
        try {
            setActionLoading(connectionId);

            const data = await apiRequest("/connection/reject", {
                method: "POST",
                body: JSON.stringify({ connectionId })
            });

            if (!data.success) {
                throw new Error(data.message);
            }

            alert(data.message);
            await fetchFriendsData();

        } catch (error) {
            alert(error.message);
        } finally {
            setActionLoading("");
        }
    }

    // withdraw send friend request
    async function handleWithdraw(connectionId) {
        try {
            setActionLoading(connectionId);

            const data = await apiRequest("/connection/withdraw", {
                method: "DELETE",
                body: JSON.stringify({ connectionId })
            });

            if (!data.success) {
                throw new Error(data.message);
            }

            await fetchFriendsData();

        } catch (error) {
            if (
                error.message?.toLowerCase().includes("connection request not found")
            ) {
                // B already rejected the request.
                // Refresh A's sent requests to remove the stale request.
                await fetchFriendsData();

                return;
            }
            alert(error.message);
        } finally {
            setActionLoading("");
        }
    }


    // unfriend 
    async function handleUnfriend(connectionId) {
        try {
            setActionLoading(connectionId);

            const data = await apiRequest("/connection/unfriend", {
                method: "DELETE",
                body: JSON.stringify({ connectionId })
            });

            if (!data.success) {
                throw new Error(data.message);
            }

            alert(data.message);

            await fetchFriendsData();

        } catch (error) {
            alert(error.message);
        } finally {
            setActionLoading("");
        }
    }

    const filteredSuggestions = suggestions.filter(user =>
        user.name?.toLowerCase().includes(search.toLowerCase())
    );

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center dark:bg-gray-950">
                <LoaderCircle className="animate-spin text-indigo-600" size={35} />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 px-4 py-8 dark:bg-gray-950">
            <div className="mx-auto max-w-6xl">
                {/* Friend Request Confirmation Modal */}
                {confirmUser && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">

                        <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl dark:bg-gray-900">

                            <div className="mb-4 flex items-center gap-3">
                                <img
                                    src={confirmUser.image || "https://placehold.co/60x60"}
                                    alt={confirmUser.name}
                                    className="h-14 w-14 rounded-full object-cover"
                                />

                                <div>
                                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                                        Send Friend Request
                                    </h2>

                                    <p className="text-sm text-gray-500 dark:text-gray-400">
                                        {confirmUser.name}
                                    </p>
                                </div>
                            </div>

                            <p className="mb-6 text-gray-600 dark:text-gray-300">
                                Are you sure you want to send a friend request to{" "}
                                <span className="font-semibold">
                                    {confirmUser.name}
                                </span>?
                            </p>

                            <div className="flex justify-end gap-3">

                                <button
                                    onClick={() => setConfirmUser(null)}
                                    className="rounded-lg bg-gray-200 px-4 py-2 text-gray-700 hover:bg-gray-300 dark:bg-gray-700 dark:text-white"
                                >
                                    Cancel
                                </button>

                                <button
                                    onClick={async () => {
                                        await handleSendRequest(confirmUser._id);
                                        setConfirmUser(null);
                                    }}
                                    disabled={actionLoading === confirmUser._id}
                                    className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700 disabled:opacity-50"
                                >
                                    <UserPlus size={17} />
                                    Confirm
                                </button>

                            </div>

                        </div>
                    </div>
                )}

                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                        Friends
                    </h1>
                    <p className="mt-2 text-gray-500 dark:text-gray-400">
                        Connect with people and grow your social circle.
                    </p>
                </div>

                {error && (
                    <p className="mb-5 rounded-lg bg-red-100 p-3 text-red-600">
                        {error}
                    </p>
                )}

                {/* Friend Requests */}
                <section className="mb-10">
                    <h2 className="mb-4 flex items-center gap-2 text-xl font-semibold text-gray-800 dark:text-white">
                        <UserPlus className="text-indigo-600" />
                        Friend Requests ({requests.length})
                    </h2>

                    {requests.length === 0 ? (
                        <p className="rounded-xl bg-white p-5 text-gray-500 shadow-sm dark:bg-gray-900 dark:text-gray-400">
                            No pending friend requests.
                        </p>
                    ) : (
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {requests.map(request => {
                                const user = request.fromUserId;

                                return (
                                    <div
                                        key={request._id}
                                        className="rounded-xl bg-white p-5 shadow-sm dark:bg-gray-900"
                                    >
                                        <div className="flex items-center gap-3">
                                            <img to={`/users/${user._id}`}
                                                src={user.image || "https://placehold.co/60x60"}
                                                alt={user.name}
                                                className="h-14 w-14 rounded-full object-cover"
                                            />
                                            <div>
                                                <h3 className="font-semibold text-gray-900 dark:text-white">
                                                    {user.name}
                                                </h3>
                                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                                    {user.city || user.email}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="mt-4 flex gap-2">
                                            <button
                                                onClick={() => handleAccept(request._id)}
                                                disabled={actionLoading === request._id}
                                                className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-white hover:bg-indigo-700 disabled:opacity-50"
                                            >
                                                <UserCheck size={17} />
                                                Accept
                                            </button>

                                            <button
                                                onClick={() => handleReject(request._id)}
                                                disabled={actionLoading === request._id}
                                                className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-red-100 px-3 py-2 text-red-600 hover:bg-red-200 disabled:opacity-50"
                                            >
                                                <UserX size={17} />
                                                Reject
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </section>

                {/* Sent Friend Requests */}
                <section className="mb-10">
                    <h2 className="mb-4 text-xl font-semibold text-gray-800 dark:text-white">
                        Sent Friend Requests ({sentRequests.length})
                    </h2>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {sentRequests.map(connection => {
                            const friend = connection.toUserId;

                            return (
                                <div
                                    key={connection._id}
                                    className="rounded-xl bg-white p-5 shadow-sm dark:bg-gray-900"
                                >
                                    {/* Friend Profile */}
                                    <Link
                                        to={`/users/${friend._id}`}
                                        className="flex items-center gap-3"
                                    >
                                        <img
                                            src={friend.image || "https://placehold.co/60x60"}
                                            alt={friend.name}
                                            className="h-14 w-14 rounded-full object-cover"
                                        />

                                        <div>
                                            <h3 className="font-semibold text-gray-900 dark:text-white">
                                                {friend.name}
                                            </h3>

                                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                                {friend.city || friend.email}
                                            </p>
                                        </div>
                                    </Link>

                                    {/* Withdraw Request Button */}
                                    <button
                                        onClick={() => handleWithdraw(connection._id)}
                                        disabled={actionLoading === connection._id}
                                        className="mt-4 w-full rounded-lg bg-red-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-600 disabled:opacity-50"
                                    >
                                        {actionLoading === connection._id
                                            ? "Withdrawing..."
                                            : "Withdraw Request"}
                                    </button>
                                </div>
                            );
                        })}
                    </div>
                </section>

                {/* Friend Suggestions */}
                <section className="mb-10">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                        <h2 className="flex items-center gap-2 text-xl font-semibold text-gray-800 dark:text-white">
                            <Users className="text-indigo-600" />
                            People You May Know
                        </h2>

                        <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 dark:border-gray-700 dark:bg-gray-900">
                            <Search size={18} className="text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search people..."
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                className="w-40 bg-transparent text-sm text-gray-800 outline-none dark:text-white"
                            />
                        </div>
                    </div>

                    {filteredSuggestions.length === 0 ? (
                        <p className="rounded-xl bg-white p-5 text-gray-500 shadow-sm dark:bg-gray-900 dark:text-gray-400">
                            No people found.
                        </p>
                    ) : (
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {filteredSuggestions.map(user => (
                                <div
                                    key={user._id}
                                    className="rounded-xl bg-white p-5 shadow-sm dark:bg-gray-900"
                                >
                                    <div className="flex items-center gap-3">
                                        <Link to={`/users/${user._id}`}>
                                            <img
                                                src={user.image || "https://placehold.co/60x60"}
                                                alt={user.name}
                                                className="h-14 w-14 rounded-full object-cover cursor-pointer"
                                            />
                                        </Link>

                                        <div className="min-w-0">
                                            <Link to={`/users/${user._id}`}>
                                                <h3 className="truncate font-semibold text-gray-900 hover:text-indigo-600 dark:text-white">
                                                    {user.name}
                                                </h3>
                                            </Link>

                                            <p className="truncate text-sm text-gray-500 dark:text-gray-400">
                                                {user.city || user.email}
                                            </p>
                                        </div>
                                    </div>

                                    <button
                                        onClick={() => setConfirmUser(user)}
                                        disabled={actionLoading === user._id}
                                        className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700 disabled:opacity-50"
                                    >
                                        <UserPlus size={17} />
                                        Add Friend
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </section>

                {/* My Friends */}
                <section>
                    <h2 className="mb-4 flex items-center gap-2 text-xl font-semibold text-gray-800 dark:text-white">
                        <UserCheck className="text-green-600" />
                        My Friends ({friends.length})
                    </h2>

                    {friends.length === 0 ? (
                        <p className="rounded-xl bg-white p-5 text-gray-500 shadow-sm dark:bg-gray-900 dark:text-gray-400">
                            You haven't added any friends yet.
                        </p>
                    ) : (
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {friends.map(connection => {
                                const friend =
                                    String(connection.fromUserId._id) === String(currentUserId)
                                        ? connection.toUserId
                                        : connection.fromUserId;

                                return (
                                    <div
                                        key={connection._id}
                                        className="rounded-xl bg-white p-5 shadow-sm dark:bg-gray-900"
                                    >
                                        {/* Clickable Friend Profile */}
                                        <Link
                                            to={`/users/${friend._id}`}
                                            className="flex items-center gap-3"
                                        >
                                            <img
                                                src={friend.image || "https://placehold.co/60x60"}
                                                alt={friend.name}
                                                className="h-14 w-14 rounded-full object-cover"
                                                onClick={() => {const senderId = notification.senderId?._id;

                                        if (senderId) {
                                            navigate(`/users/${senderId}`);
                                        }}}
                                            />

                                            <div>
                                                <h3 className="font-semibold text-gray-900 hover:text-indigo-600 dark:text-white">
                                                    {friend.name}
                                                </h3>

                                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                                    {friend.city || friend.email}
                                                </p>
                                            </div>
                                        </Link>

                                        {/* Unfriend Button */}
                                        <button
                                            onClick={() => handleUnfriend(connection._id)}
                                            disabled={actionLoading === connection._id}
                                            className="mt-4 w-full rounded-lg bg-red-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-600 disabled:opacity-50"
                                        >
                                            {actionLoading === connection._id
                                                ? "Removing..."
                                                : "Unfriend"}
                                        </button>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </section>

            </div>
        </div>
    );
}
