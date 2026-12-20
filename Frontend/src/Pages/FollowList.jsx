
import React, { useEffect, useState } from "react";
import { useParams, useLocation, Link } from "react-router-dom";
import { apiRequest } from "../Service/api";
import { ArrowLeft } from "lucide-react";

export default function FollowList() {
    const { userId } = useParams();
    const location = useLocation();

    const isFollowers = location.pathname.endsWith("/followers");

    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        async function fetchUsers() {
            try {
                setLoading(true);
                setError("");

                const endpoint = isFollowers
                    ? `/follow/followers/${userId}`
                    : `/follow/following/${userId}`;

                const data = await apiRequest(endpoint);

                if (data.success) {
                    const list = isFollowers
                        ? data.followers
                        : data.following;

                    setUsers(
                        list.map((item) =>
                            isFollowers ? item.follower : item.following
                        ).filter(Boolean)
                    );
                } else {
                    setError(data.message || "Unable to load users");
                }
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        }

        fetchUsers();
    }, [userId, isFollowers]);

    return (
        <div className="min-h-screen bg-gray-100 p-6 dark:bg-gray-950">
            <div className="mx-auto max-w-xl rounded-2xl bg-white p-6 shadow-lg dark:bg-gray-900">

                <Link
                    to={`/users/${userId}`}
                    className="mb-6 inline-flex items-center gap-2 text-purple-600"
                >
                    <ArrowLeft size={18} />
                    Back to Profile
                </Link>

                <h1 className="mb-6 text-2xl font-bold dark:text-white">
                    {isFollowers ? "Followers" : "Following"}
                </h1>

                {loading && (
                    <p className="text-center text-gray-500">
                        Loading...
                    </p>
                )}

                {error && (
                    <p className="text-center text-red-500">{error}</p>
                )}

                {!loading && !error && users.length === 0 && (
                    <p className="py-8 text-center text-gray-500">
                        No users found.
                    </p>
                )}

                <div className="space-y-4">
                    {users.map((person) => (
                        <Link
                            key={person._id}
                            to={`/users/${person._id}`}
                            className="flex items-center gap-4 rounded-xl p-3 hover:bg-gray-100 dark:hover:bg-gray-800"
                        >
                            <img
                                src={person.image}
                                alt={person.name}
                                className="h-12 w-12 rounded-full object-cover"
                            />

                            <div>
                                <p className="font-semibold dark:text-white">
                                    {person.name}
                                </p>

                                <p className="text-sm text-gray-500">
                                    @{person.username || "user"}
                                </p>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
        </div>
    );
}
