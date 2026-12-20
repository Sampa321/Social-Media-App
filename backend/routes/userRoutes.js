
import express from "express";

import {
    getProfile,
    updateProfile,
    getPublicProfile
} from "../controllers/UserControllers.js";

import { auth } from "../middlewares/auth.js";
import { upload } from "../middlewares/upload.js";

const userRouter = express.Router();

// Get logged-in user's profile
userRouter.get("/profile", auth, getProfile);

// Update logged-in user's profile
userRouter.patch(
    "/update-profile",
    auth,
    upload.single("image"),
    updateProfile
);

// View another user's public profile
userRouter.get("/:userId", auth, getPublicProfile);

export default userRouter;
