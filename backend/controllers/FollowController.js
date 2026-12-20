
import mongoose from "mongoose";
import Follow from "../Models/Follow.js";
import User from "../Models/User.js";

// 1. Follow a user
export async function followUser(req, res) {
    try {
        const followerId = req.user._id;
        const followingId = req.params.userId;

        if (!mongoose.isValidObjectId(followingId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID"
            });
        }

        if (followerId.toString() === followingId) {
            return res.status(400).json({
                success: false,
                message: "You cannot follow yourself"
            });
        }

        const targetUser = await User.findById(followingId);

        if (!targetUser) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        const existingFollow = await Follow.findOne({
            follower: followerId,
            following: followingId
        });

        if (existingFollow) {
            return res.status(409).json({
                success: false,
                message: "You are already following this user"
            });
        }

        await Follow.create({
            follower: followerId,
            following: followingId
        });

        const followersCount = await Follow.countDocuments({
            following: followingId
        });

        const followingCount = await Follow.countDocuments({
            follower: followingId
        });

        return res.status(201).json({
            success: true,
            message: "User followed successfully",
            followersCount,
            followingCount
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "You are already following this user"
            });
        }

        console.error("Follow user error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
}


// 2. Unfollow a user
export async function unfollowUser(req, res) {
    try {
        const followerId = req.user._id;
        const followingId = req.params.userId;

        if (!mongoose.isValidObjectId(followingId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID"
            });
        }


        const targetUser = await User.findById(followingId);

if (!targetUser) {
    return res.status(404).json({
        success: false,
        message: "User not found"
    });
}


        const deletedFollow = await Follow.findOneAndDelete({
            follower: followerId,
            following: followingId
        });

        if (!deletedFollow) {
            return res.status(404).json({
                success: false,
                message: "You are not following this user"
            });
        }

        const followersCount = await Follow.countDocuments({
            following: followingId
        });

        return res.status(200).json({
            success: true,
            message: "User unfollowed successfully",
            followersCount
        });

    } catch (error) {
        console.error("Unfollow user error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
}


// 3. Get followers of a user
export async function getFollowers(req, res) {
    try {
        const { userId } = req.params;

        if (!mongoose.isValidObjectId(userId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID"
            });
        }

        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        const followers = await Follow.find({
            following: userId
        })
        .populate("follower", "name username image bio city")
        .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: followers.length,
            followers
        });

    } catch (error) {
        console.error("Get followers error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
}


// 4. Get following list
export async function getFollowing(req, res) {
    try {
        const { userId } = req.params;

        if (!mongoose.isValidObjectId(userId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID"
            });
        }

        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        const following = await Follow.find({
            follower: userId
        })
        .populate("following", "name username image bio city")
        .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: following.length,
            following
        });

    } catch (error) {
        console.error("Get following error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
}


// 5. Check follow status
export async function getFollowStatus(req, res) {
    try {
        const currentUserId = req.user._id;
        const targetUserId = req.params.userId;

        if (!mongoose.isValidObjectId(targetUserId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID"
            });
        }

        const targetUser = await User.findById(targetUserId);

        if (!targetUser) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        const [isFollowing, isFollowedBy, followersCount, followingCount] =
            await Promise.all([
                Follow.exists({
                    follower: currentUserId,
                    following: targetUserId
                }),
                Follow.exists({
                    follower: targetUserId,
                    following: currentUserId
                }),
                Follow.countDocuments({
                    following: targetUserId
                }),
                Follow.countDocuments({
                    follower: targetUserId
                })
            ]);

        return res.status(200).json({
            success: true,
            isFollowing: Boolean(isFollowing),
            isFollowedBy: Boolean(isFollowedBy),
            followersCount,
            followingCount
        });

    } catch (error) {
        console.error("Follow status error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
}
