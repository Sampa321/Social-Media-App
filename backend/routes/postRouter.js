import express from "express"
import { deletePost, getAllPosts, getFeedPosts, likePost, uploadPost, updatePost, addComment, getComments, deleteComment, editComment, replyToComment, likeComment} from "../controllers/postControllers.js"
import {auth} from "../middlewares/auth.js"
import {upload} from "../middlewares/upload.js"

const postRouter = express.Router()

postRouter.get("/all-posts", getAllPosts)
postRouter.get("/posts", getFeedPosts)
postRouter.post("/upload", auth, upload.single("image"), uploadPost)
postRouter.patch("/update", auth, upload.single("image"), updatePost);
postRouter.delete("/delete", auth, deletePost)
postRouter.patch("/like", auth, likePost)

// Comments
postRouter.post("/comment", auth, addComment);
postRouter.get("/comments/:postId", auth, getComments);
postRouter.delete("/comment/delete", auth, deleteComment);
postRouter.patch("/comment/edit", auth, editComment);

// Reply to comment
postRouter.post("/comment/reply", auth, replyToComment);

// Like or unlike comment
postRouter.patch("/comment/like", auth, likeComment);

export default postRouter;