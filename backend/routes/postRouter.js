import express from "express"
import { deletePost, getAllPosts, getFeedPosts, likePost, uploadPost, updatePost } from "../controllers/postControllers.js"
import {auth} from "../middlewares/auth.js"
import {upload} from "../middlewares/upload.js"

const postRouter = express.Router()

postRouter.get("/all-posts", getAllPosts)
postRouter.get("/posts", getFeedPosts)
postRouter.post("/upload", auth, upload.single("image"), uploadPost)
postRouter.patch("/update", auth, upload.single("image"), updatePost);
postRouter.delete("/delete", auth, deletePost)
postRouter.patch("/like", auth, likePost)


export default postRouter;