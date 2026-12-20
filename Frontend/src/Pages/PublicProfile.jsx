
import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { apiRequest } from "../Service/api";
import { MapPin, UserPlus, UserCheck } from "lucide-react";

export default function PublicProfile() {
    const { userId } = useParams();

    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);
    const [error, setError] = useState("");

    async function fetchProfile() {
        try {
            setLoading(true);
            setError("");

            const data = await apiRequest(`/user/${userId}`);

            if (data.success) {
                setProfile(data.user);
            } else {
                setError(data.message || "Profile not found");
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        fetchProfile();
    }, [userId]);

    async function handleFollow() {
        if (!profile || updating) return;

        try {
            setUpdating(true);
            setError("");

            const data = await apiRequest(`/follow/${userId}`, {
                method: profile.isFollowing ? "DELETE" : "POST"
            });

            if (data.success) {
                await fetchProfile();
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setUpdating(false);
        }
    }

    if (loading) {
        return <p className="p-8 text-center">Loading profile...</p>;
    }

    if (error && !profile) {
        return <p className="p-8 text-center text-red-500">{error}</p>;
    }

    if (!profile) return null;

    return (
        <div className="min-h-screen bg-gray-100 p-6 dark:bg-gray-950">
            <div className="mx-auto max-w-2xl rounded-2xl bg-white p-8 shadow-lg dark:bg-gray-900">

                <div className="flex flex-col items-center">

                    <img
                        src={profile.image}
                        alt={profile.name}
                        className="h-32 w-32 rounded-full border-4 border-purple-500 object-cover"
                    />

                    <h1 className="mt-4 text-2xl font-bold dark:text-white">
                        {profile.name}
                    </h1>

                    <p className="text-gray-500">
                        @{profile.username || "user"}
                    </p>

                    {profile.bio && (
                        <p className="mt-4 text-center text-gray-700 dark:text-gray-300">
                            {profile.bio}
                        </p>
                    )}

                    {profile.city && (
                        <p className="mt-3 flex items-center gap-2 text-gray-500">
                            <MapPin size={17} />
                            {profile.city}
                        </p>
                    )}

                    {/* Followers and Following */}
                    <div className="mt-6 flex gap-10 text-center">

                        <Link
                            to={`/users/${userId}/followers`}
                            className="hover:text-purple-600"
                        >
                            <p className="text-xl font-bold dark:text-white">
                                {profile.followersCount || 0}
                            </p>
                            <p className="text-sm text-gray-500">
                                Followers
                            </p>
                        </Link>

                        <Link
                            to={`/users/${userId}/following`}
                            className="hover:text-purple-600"
                        >
                            <p className="text-xl font-bold dark:text-white">
                                {profile.followingCount || 0}
                            </p>
                            <p className="text-sm text-gray-500">
                                Following
                            </p>
                        </Link>

                    </div>

                    {/* Follow button */}
                    <button
                        onClick={handleFollow}
                        disabled={updating}
                        className="mt-6 flex items-center gap-2 rounded-xl bg-purple-600 px-8 py-3 font-semibold text-white hover:bg-purple-700 disabled:opacity-50"
                    >
                        {profile.isFollowing
                            ? <UserCheck size={19} />
                            : <UserPlus size={19} />
                        }

                        {updating
                            ? "Please wait..."
                            : profile.isFollowing
                                ? "Following"
                                : "Follow"
                        }
                    </button>

                    {error && (
                        <p className="mt-4 text-sm text-red-500">
                            {error}
                        </p>
                    )}

                </div>
            </div>
        </div>
    );
}
