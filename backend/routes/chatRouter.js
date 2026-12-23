
import express from "express";

import {
    sendMessage,
    getMessages
} from "../controllers/chatControllers.js";

import { auth } from "../middlewares/auth.js";
import chatUpload from "../middlewares/chatUpload.js"

const chatRouter = express.Router();

// Send a message
chatRouter.post("/send", auth, chatUpload.single("file"), sendMessage);

// Get conversation messages
chatRouter.get("/:userId", auth, getMessages);

export default chatRouter;
