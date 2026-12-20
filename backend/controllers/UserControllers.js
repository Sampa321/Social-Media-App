
import mongoose from "mongoose";
import user from "../Models/User.js";
import Follow from "../Models/Follow.js";
import cloudinary from "../configs/cloudinary.js";


export async function getProfile(req, res) {
    try {
        console.log("GET PROFILE API CALLED");
        console.log("Logged-in user:", req.user);

        if (!req.user || !req.user._id) {
            return res.status(401).json({
                success: false,
                message: "Authentication user not found"
            });
        }

        const userObj = await user.findById(req.user._id)
            .select("-password");

        if (!userObj) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Profile fetched successfully!",
            user: userObj
        });

    } catch (error) {
        console.error("GET PROFILE ERROR:", error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
}



// 2. Update the logged-in user's profile

export async function updateProfile(req, res) {
    try {
        const { bio, city, dateOfBirth } = req.body;

        const userObj = await user.findById(req.user._id);

        if (!userObj) {
            return res.status(404).json({
                success: false,
                message: "User not found!"
            });
        }

        // Update bio
        if (bio !== undefined) {
            if (typeof bio !== "string") {
                return res.status(400).json({
                    success: false,
                    message: "Bio must be a string."
                });
            }

            userObj.bio = bio.trim();
        }

        // Update city
        if (city !== undefined) {
            if (typeof city !== "string") {
                return res.status(400).json({
                    success: false,
                    message: "City must be a string."
                });
            }

            userObj.city = city.trim();
        }

        // Update date of birth
        if (dateOfBirth !== undefined) {
            if (dateOfBirth === "") {
                userObj.dateOfBirth = null;
            } else {
                const parsedDate = new Date(dateOfBirth);

                if (isNaN(parsedDate.getTime())) {
                    return res.status(400).json({
                        success: false,
                        message: "Invalid date of birth."
                    });
                }

                if (parsedDate > new Date()) {
                    return res.status(400).json({
                        success: false,
                        message: "Date of birth cannot be in the future."
                    });
                }

                userObj.dateOfBirth = parsedDate;
            }
        }

        // Upload profile image
        if (req.file) {
            if (!req.file.buffer) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid image file."
                });
            }

            const imageUrl = await new Promise((resolve, reject) => {
                const stream = cloudinary.uploader.upload_stream(
                    {
                        folder: "meetly-profiles",
                        resource_type: "image"
                    },
                    (error, result) => {
                        if (error) {
                            return reject(error);
                        }

                        if (!result?.secure_url) {
                            return reject(
                                new Error("Cloudinary image upload failed.")
                            );
                        }

                        resolve(result.secure_url);
                    }
                );

                stream.end(req.file.buffer);
            });

            userObj.image = imageUrl;
        }

        // Save all profile changes
        await userObj.save();

        // Return updated user details
        const updatedUser = await user.findById(userObj._id)
            .select("-password");

        return res.status(200).json({
            success: true,
            message: "Profile updated successfully!",
            user: updatedUser
        });

    } catch (error) {
        console.error("Update profile error:", error);

        return res.status(500).json({
            success: false,
            message: error.message || "Failed to update profile."
        });
    }
}


// 3. Get another user's public profile
export async function getPublicProfile(req, res) {
    try {
        const { userId } = req.params;
        const currentUserId = req.user._id;

        if (!mongoose.isValidObjectId(userId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID."
            });
        }

        const profileUser = await user.findById(userId)
            .select("name username bio city image isVerified createdAt");

        if (!profileUser) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        const [
            followersCount,
            followingCount,
            isFollowing,
            isFollowedBy
        ] = await Promise.all([
            Follow.countDocuments({
                following: userId
            }),

            Follow.countDocuments({
                follower: userId
            }),

            Follow.exists({
                follower: currentUserId,
                following: userId
            }),

            Follow.exists({
                follower: userId,
                following: currentUserId
            })
        ]);

        return res.status(200).json({
            success: true,
            message: "Public profile fetched successfully!",
            user: {
                ...profileUser.toObject(),
                followersCount,
                followingCount,
                isFollowing: Boolean(isFollowing),
                isFollowedBy: Boolean(isFollowedBy)
            }
        });

    } catch (error) {
        console.error("Get public profile error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch public profile."
        });
    }
}
