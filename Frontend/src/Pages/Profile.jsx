import React, { useState, useEffect } from "react";
import { apiRequest } from "../Service/api.js";
import {
    Mail,
    MapPin,
    FileText,
    Camera,
    Save,
    CalendarDays,
    LoaderCircle,
} from "lucide-react";

export default function Profile() {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [bio, setBio] = useState("");
    const [city, setCity] = useState("");
    const [dateOfBirth, setDateOfBirth] = useState("");

    const [friendsCount, setFriendsCount] = useState(0);
    const [followersCount, setFollowersCount] = useState(0);
    const [followingCount, setFollowingCount] = useState(0);

    const [selectedImage, setSelectedImage] = useState(null);
    const [preview, setPreview] = useState("");

    // Fetch profile and social counts
    useEffect(() => {
        async function fetchProfile() {
            try {
                setLoading(true);
                setError("");

                const profileData = await apiRequest("/user/profile");

                if (!profileData.success) {
                    throw new Error(
                        profileData.message || "Profile not found"
                    );
                }

                const profileUser = profileData.user;

                setUser(profileUser);
                setBio(profileUser.bio || "");
                setCity(profileUser.city || "");

                setDateOfBirth(
                    profileUser.dateOfBirth
                        ? new Date(profileUser.dateOfBirth)
                              .toISOString()
                              .split("T")[0]
                        : ""
                );

                const userId = profileUser._id;

                const [friendsData, followData] = await Promise.all([
                    apiRequest("/connection/friends"),
                    apiRequest(`/follow/status/${userId}`),
                ]);

                if (friendsData.success) {
                    setFriendsCount(friendsData.friends?.length || 0);
                }

                if (followData.success) {
                    setFollowersCount(followData.followersCount || 0);
                    setFollowingCount(followData.followingCount || 0);
                }
            } catch (err) {
                setError(err.message || "Failed to load profile");
            } finally {
                setLoading(false);
            }
        }

        fetchProfile();
    }, []);

    // Image preview
    useEffect(() => {
        if (!selectedImage) {
            setPreview("");
            return;
        }

        const imageUrl = URL.createObjectURL(selectedImage);
        setPreview(imageUrl);

        return () => URL.revokeObjectURL(imageUrl);
    }, [selectedImage]);

    // Save profile
    async function handleUpdateProfile(e) {
        e.preventDefault();

        setSaving(true);
        setError("");
        setSuccess("");

        try {
            const formData = new FormData();

            formData.append("bio", bio);
            formData.append("city", city);
            formData.append("dateOfBirth", dateOfBirth);

            if (selectedImage) {
                formData.append("image", selectedImage);
            }

            const data = await apiRequest("/user/update-profile", {
                method: "PATCH",
                body: formData,
            });

            if (!data.success) {
                throw new Error(
                    data.message || "Failed to update profile"
                );
            }

            setUser(data.user);
            setBio(data.user.bio || "");
            setCity(data.user.city || "");

            setDateOfBirth(
                data.user.dateOfBirth
                    ? new Date(data.user.dateOfBirth)
                          .toISOString()
                          .split("T")[0]
                    : dateOfBirth
            );

            setSelectedImage(null);
            setSuccess(data.message || "Profile updated successfully!");
        } catch (err) {
            setError(err.message || "Failed to update profile");
        } finally {
            setSaving(false);
        }
    }

    // Loading screen
    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center dark:bg-gray-950">
                <LoaderCircle
                    className="animate-spin text-purple-600"
                    size={35}
                />
            </div>
        );
    }

    if (error && !user) {
        return (
            <p className="p-6 text-center text-red-500">
                {error}
            </p>
        );
    }

    if (!user) return null;

    // Format DOB for display
    const formattedDOB = user.dateOfBirth
        ? new Date(user.dateOfBirth).toLocaleDateString("en-IN", {
              day: "2-digit",
              month: "long",
              year: "numeric",
          })
        : "Not added";

    return (
        <div className="min-h-screen bg-gray-100 p-4 dark:bg-gray-950 sm:p-6">
            <div className="mx-auto max-w-2xl space-y-6">

                {/* Profile Display */}
                <div className="rounded-2xl bg-white p-6 shadow-lg dark:bg-gray-900 sm:p-8">

                    {/* Profile Image */}
                    <div className="flex flex-col items-center">
                        <img
                            src={
                                preview ||
                                user.image ||
                                "https://placehold.co/120x120"
                            }
                            alt="Profile"
                            className="h-32 w-32 rounded-full border-4 border-purple-500 object-cover"
                        />

                        {/* Name */}
                        <h1 className="mt-4 text-2xl font-bold text-gray-900 dark:text-white">
                            {user.name}
                        </h1>

                        {/* Email */}
                        <p className="mt-1 flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                            <Mail size={16} />
                            {user.email}
                        </p>
                    </div>

                    {/* Friends / Followers / Following */}
                    <div className="mt-6 flex justify-center gap-8 border-b border-gray-200 pb-6 dark:border-gray-700">

                        <div className="text-center">
                            <p className="text-xl font-bold text-gray-900 dark:text-white">
                                {friendsCount}
                            </p>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                Friends
                            </p>
                        </div>

                        <div className="text-center">
                            <p className="text-xl font-bold text-gray-900 dark:text-white">
                                {followersCount}
                            </p>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                Followers
                            </p>
                        </div>

                        <div className="text-center">
                            <p className="text-xl font-bold text-gray-900 dark:text-white">
                                {followingCount}
                            </p>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                Following
                            </p>
                        </div>
                    </div>

                    {/* Bio */}
                    <div className="mt-6 text-center">
                        <p className="whitespace-pre-wrap text-gray-600 dark:text-gray-300">
                            {user.bio || "No bio added yet."}
                        </p>
                    </div>

                    {/* At a Glance */}
                    <div className="mt-6 rounded-xl bg-gray-100 p-5 dark:bg-gray-800">
                        <h2 className="mb-5 text-lg font-semibold text-gray-900 dark:text-white">
                            At a Glance
                        </h2>

                        {/* Location */}
                        <div className="mb-5 flex items-center gap-3">
                            <MapPin
                                className="text-purple-600"
                                size={22}
                            />

                            <div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    Location
                                </p>

                                <p className="font-medium text-gray-900 dark:text-white">
                                    {user.city || "Not added"}
                                </p>
                            </div>
                        </div>

                        {/* DOB */}
                        <div className="flex items-center gap-3">
                            <CalendarDays
                                className="text-purple-600"
                                size={22}
                            />

                            <div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    Date of Birth
                                </p>

                                <p className="font-medium text-gray-900 dark:text-white">
                                    {formattedDOB}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Edit Profile Form */}
                <div className="rounded-2xl bg-white p-6 shadow-lg dark:bg-gray-900 sm:p-8">

                    <h2 className="mb-6 text-xl font-bold text-gray-900 dark:text-white">
                        Edit Profile
                    </h2>

                    <form onSubmit={handleUpdateProfile}>

                        {/* Profile Image Upload */}
                        <div className="mb-6 flex flex-col items-center">
                            <div className="relative">
                                <img
                                    src={
                                        preview ||
                                        user.image ||
                                        "https://placehold.co/120x120"
                                    }
                                    alt="Profile Preview"
                                    className="h-28 w-28 rounded-full border-4 border-purple-500 object-cover"
                                />

                                <label
                                    htmlFor="profileImage"
                                    className="absolute bottom-1 right-1 cursor-pointer rounded-full bg-purple-600 p-2 text-white hover:bg-purple-700"
                                >
                                    <Camera size={20} />
                                </label>

                                <input
                                    type="file"
                                    id="profileImage"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={(e) => {
                                        const file = e.target.files?.[0];

                                        if (!file) return;

                                        if (file.size > 5 * 1024 * 1024) {
                                            setError(
                                                "Image must be smaller than 5 MB."
                                            );
                                            e.target.value = "";
                                            return;
                                        }

                                        setError("");
                                        setSelectedImage(file);
                                    }}
                                />
                            </div>

                            <p className="mt-2 text-xs text-gray-500">
                                Upload profile image (Max 5 MB)
                            </p>
                        </div>

                        {/* Email */}
                        <div className="mb-5">
                            <label className="mb-2 block font-semibold text-gray-700 dark:text-gray-300">
                                Email
                            </label>

                            <div className="flex items-center gap-3 rounded-lg bg-gray-100 p-3 dark:bg-gray-800">
                                <Mail size={20} />

                                <span className="text-gray-900 dark:text-white">
                                    {user.email}
                                </span>
                            </div>
                        </div>

                        {/* City */}
                        <div className="mb-5">
                            <label className="mb-2 block font-semibold text-gray-700 dark:text-gray-300">
                                Location
                            </label>

                            <div className="flex items-center gap-3 rounded-lg border border-gray-300 px-3 dark:border-gray-700">
                                <MapPin size={20} />

                                <input
                                    type="text"
                                    value={city}
                                    onChange={(e) => setCity(e.target.value)}
                                    placeholder="Enter your city"
                                    className="w-full bg-transparent p-3 outline-none dark:text-white"
                                />
                            </div>
                        </div>

                        {/* Date of Birth - Calendar Picker */}
                        <div className="mb-5">
                            <label
                                htmlFor="dateOfBirth"
                                className="mb-2 block font-semibold text-gray-700 dark:text-gray-300"
                            >
                                Date of Birth
                            </label>

                            <div className="flex items-center gap-3 rounded-lg border border-gray-300 px-3 dark:border-gray-700">
                                <CalendarDays
                                    size={20}
                                    className="shrink-0 text-purple-600"
                                />

                                <input
                                    id="dateOfBirth"
                                    name="dateOfBirth"
                                    type="date"
                                    value={dateOfBirth}
                                    onChange={(e) =>
                                        setDateOfBirth(e.target.value)
                                    }
                                    max={new Date()
                                        .toISOString()
                                        .split("T")[0]}
                                    className="w-full cursor-pointer bg-transparent p-3 outline-none dark:text-white"
                                />
                            </div>

                            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                                Click the date field to select your birthday
                                from the calendar.
                            </p>
                        </div>

                        {/* Bio */}
                        <div className="mb-6">
                            <label className="mb-2 block font-semibold text-gray-700 dark:text-gray-300">
                                Bio
                            </label>

                            <div className="flex items-start gap-3 rounded-lg border border-gray-300 px-3 dark:border-gray-700">
                                <FileText className="mt-3" size={20} />

                                <textarea
                                    value={bio}
                                    onChange={(e) => setBio(e.target.value)}
                                    placeholder="Write something about yourself..."
                                    rows={4}
                                    maxLength={250}
                                    className="w-full resize-none bg-transparent p-3 outline-none dark:text-white"
                                />
                            </div>

                            <p className="mt-1 text-right text-xs text-gray-500">
                                {bio.length}/250 characters
                            </p>
                        </div>

                        {/* Error Message */}
                        {error && (
                            <p className="mb-4 rounded-lg bg-red-100 p-3 text-center text-red-600">
                                {error}
                            </p>
                        )}

                        {/* Success Message */}
                        {success && (
                            <p className="mb-4 rounded-lg bg-green-100 p-3 text-center text-green-600">
                                {success}
                            </p>
                        )}

                        {/* Save Profile */}
                        <button
                            type="submit"
                            disabled={saving}
                            className="flex w-full items-center justify-center gap-2 rounded-lg bg-purple-600 py-3 font-semibold text-white hover:bg-purple-700 disabled:opacity-60"
                        >
                            <Save size={20} />

                            {saving ? "Saving..." : "Save Profile"}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}