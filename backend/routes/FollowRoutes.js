
import express from "express";

import {
    followUser,
    unfollowUser,
    getFollowers,
    getFollowing,
    getFollowStatus
} from "../controllers/FollowController.js";

import { auth } from "../middlewares/auth.js";

const followRouter = express.Router();

// Follow a user
followRouter.post("/:userId", auth, followUser);

// Unfollow a user
followRouter.delete("/:userId", auth, unfollowUser);

// Get followers
followRouter.get("/followers/:userId", auth, getFollowers);

// Get following
followRouter.get("/following/:userId", auth, getFollowing);

// Check follow status
followRouter.get("/status/:userId", auth, getFollowStatus);

export default followRouter;
