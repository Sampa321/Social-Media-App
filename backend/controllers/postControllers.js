import Post from "../Models/Post.js"
import cloudinary from "../configs/cloudinary.js";

export async function getAllPosts(req, res) {
    try {
        const userId = req.user._id;
        if(!userId)
        {
            return res.json({success : false, message : " UserId not found"})
        }
        const allPosts =  await Post.find({userId}).sort({createAt : -1});   // Find all post from mongoDb in descending order
        return res.json({success : true, message : "Post fetched successfully", posts : allPosts})
    } catch (error) {
        return res.status(500).json({success : false, message : "Internal server error!! " + error})
    }
}


export async function getFeedPosts(req, res) {
    try {
        const posts = await Post.find({}).sort({createdAt : -1}).limit(10).populate("userId", "name email image bio city");
        return res.json({success : true, message : " feed post fetched successfully", Feedposts : posts})
    } catch (error) {
        return res.status(500).json({success : false, message : "Internal server error!! " + error.message})
    }
}

function uploadToCloudinary(fileBuffer, folder) {
    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            {
                folder,
                resource_type: "image"
            },
            (error, result) => {
                if (error) {
                    reject(error);
                } else {
                    resolve(result.secure_url);
                }
            }
        );

        stream.end(fileBuffer);
    });
}

export async function uploadPost(req, res) {
    try {
        let {desc} = req.body;

        desc = desc ?.trim() || null;

        if(!desc && !req.file)
        {
            return res.status(400).json({success : false, message : "Please write something or select an image"})
        }
       let imageUrl = null;

        if (req.file) {
            imageUrl = await uploadToCloudinary(
                req.file.buffer,
                "meetly-posts"
            );
        }

        const post = new Post({
            userId : req.user._id,
            desc, image : imageUrl
        })
        await post.save();
        return res.status(201).json({success : true, message : "Post upload successfully ", post})
    } catch (error) {
        return res.status(500).json({success : false, message : "Internal server error!! " + error})
    }
}
 

export async function deletePost(req, res) {
    try {
        const {postId} = req.body;
         if (!postId) {
            return res.status(400).json({
                success: false,
                message: "Post ID is required"
            });
        }

        const post = await Post.findById(postId);
         if (!post) {
            return res.status(404).json({
                success: false,
                message: "Post not found"
            });
        }

        if (!post.userId.equals(req.user._id)) {
            return res.status(403).json({
                success: false,
                message: "You cannot delete this post"
            });
        }
        await Post.findByIdAndDelete(postId)
        return res.json({success : true, message : "Post deleted successfully!!"})
    } catch (error) {
        return res.status(500).json({success : false, message : "Internal server error!! " + error})
    }
}
 

export async function likePost(req, res) {
    try {
        const userId = req.user._id;
        const postId = req.body.postId;
        const post = await Post.findById(postId);
        if(!post)
        {
            return res.json({success : false, message : "Post not found"})
        }
        let arr = [];
        let found = false;
        for(let ele of post.likes)
        {
            if(ele.toString() == userId.toString())
            {
                found = true
                continue
            }
            arr.push(ele);
        }

        if(found)
        {
            post.likes = arr;
            await post.save();
        }
        else
        {
            post.likes.push(userId);
            await post.save();

        }
        return res.json({ success: true, message: found ? "unliked " : "liked" });
    } catch (error) {
        return res.status(500).json({
      success: false,
      message: "Internal Server Error : " + error,
    });
    }
}


export async function updatePost(req, res)
{
    try {
        const {postId, desc} = req.body;

        if(!postId)
        {
            return res.status(400).json({success : false, message : "postId is required!!"})
        }

        const post = await Post.findById(postId);

        if (!post) {
            return res.status(404).json({
                success: false,
                message: "Post not found"
            });
        }

        // Check whether the logged-in user owns this post
        if (!post.userId.equals(req.user._id)) {
            return res.status(403).json({
                success: false,
                message: "You cannot edit this post"
            });
        }

        // Update only the fields provided
        if (desc !== undefined) {
            post.desc = desc.trim() || null;
        }

        if (req.file) {
            post.image = await uploadToCloudinary(
                req.file.buffer,
                "meetly-posts"
            );
        }

        if (!post.desc && !post.image) {
            return res.status(400).json({
                success: false,
                message: "A post must have text or an image"
            });
        }

        await post.save();

        return res.status(200).json({
            success: true,
            message: "Post updated successfully",
            post
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Internal server error: " + error.message
        });
    }
}




export async function addComment(req, res) {
    try {
        const { postId, text } = req.body;

        if (!postId || !text?.trim()) {
            return res.status(400).json({
                success: false,
                message: "Post ID and comment are required"
            });
        }

        const post = await Post.findById(postId);

        if (!post) {
            return res.status(404).json({
                success: false,
                message: "Post not found"
            });
        }

        const comment = {
            userId: req.user._id,
            text: text.trim(),
            createdAt: new Date()
        };

        post.comments.push(comment);
        await post.save();

        const updatedPost = await Post.findById(postId)
            .populate("comments.userId", "name image");

        const addedComment = updatedPost.comments[
            updatedPost.comments.length - 1
        ];

        return res.status(201).json({
            success: true,
            message: "Comment added successfully",
            comment: addedComment
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Internal server error: " + error.message
        });
    }
}


export async function getComments(req, res) {
    try {
        const { postId } = req.params;

        const post = await Post.findById(postId)
            .populate("comments.userId", "name image");

        if (!post) {
            return res.status(404).json({
                success: false,
                message: "Post not found"
            });
        }

        return res.status(200).json({
            success: true,
            comments: post.comments
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Internal server error: " + error.message
        });
    }
}


export async function deleteComment(req, res) {
    try {
        const { postId, commentId } = req.body;

        if (!postId || !commentId) {
            return res.status(400).json({
                success: false,
                message: "Post ID and comment ID are required"
            });
        }

        const post = await Post.findById(postId);

        if (!post) {
            return res.status(404).json({
                success: false,
                message: "Post not found"
            });
        }

        const comment = post.comments.id(commentId);

        if (!comment) {
            return res.status(404).json({
                success: false,
                message: "Comment not found"
            });
        }

        if (!comment.userId.equals(req.user._id)) {
            return res.status(403).json({
                success: false,
                message: "You cannot delete this comment"
            });
        }

        comment.deleteOne();
        await post.save();

        return res.status(200).json({
            success: true,
            message: "Comment deleted successfully"
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Internal server error: " + error.message
        });
    }
}


export async function editComment(req, res) {
    try {
        const { postId, commentId, text } = req.body;

        if (!postId || !commentId || !text?.trim()) {
            return res.status(400).json({
                success: false,
                message: "Post ID, comment ID and text are required"
            });
        }

        const post = await Post.findById(postId);

        if (!post) {
            return res.status(404).json({
                success: false,
                message: "Post not found"
            });
        }

        const comment = post.comments.id(commentId);

        if (!comment) {
            return res.status(404).json({
                success: false,
                message: "Comment not found"
            });
        }

        if (String(comment.userId) !== String(req.user._id)) {
            return res.status(403).json({
                success: false,
                message: "You cannot edit this comment"
            });
        }

        comment.text = text.trim();

        await post.save();

        return res.status(200).json({
            success: true,
            message: "Comment updated successfully",
            comment
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
}



export async function replyToComment(req, res) {
    try {
        const { postId, commentId, text } = req.body;

        if (!postId || !commentId || !text?.trim()) {
            return res.status(400).json({
                success: false,
                message: "Post ID, comment ID and reply text are required"
            });
        }

        const post = await Post.findById(postId);

        if (!post) {
            return res.status(404).json({
                success: false,
                message: "Post not found"
            });
        }

        const parentComment = post.comments.id(commentId);

        if (!parentComment) {
            return res.status(404).json({
                success: false,
                message: "Parent comment not found"
            });
        }

        const reply = {
            userId: req.user._id,
            text: text.trim(),
            parentComment: parentComment._id,
            likes: [],
            createdAt: new Date()
        };

        post.comments.push(reply);

        await post.save();

        const updatedPost = await Post.findById(postId)
            .populate("comments.userId", "name image");

        const addedReply = updatedPost.comments[
            updatedPost.comments.length - 1
        ];

        return res.status(201).json({
            success: true,
            message: "Reply added successfully",
            reply: addedReply
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Internal server error: " + error.message
        });
    }
}



// Like comment of another parent comment
export async function likeComment(req, res) {
    try {
        const { postId, commentId } = req.body;
        const userId = req.user._id;

        if (!postId || !commentId) {
            return res.status(400).json({
                success: false,
                message: "Post ID and comment ID are required"
            });
        }

        const post = await Post.findById(postId);

        if (!post) {
            return res.status(404).json({
                success: false,
                message: "Post not found"
            });
        }

        const comment = post.comments.id(commentId);

        if (!comment) {
            return res.status(404).json({
                success: false,
                message: "Comment not found"
            });
        }

        const alreadyLiked = comment.likes.some(
            id => String(id) === String(userId)
        );

        if (alreadyLiked) {
            comment.likes.pull(userId);
        } else {
            comment.likes.push(userId);
        }

        await post.save();

        return res.status(200).json({
            success: true,
            message: alreadyLiked ? "Comment unliked" : "Comment liked",
            likes: comment.likes,
            isLiked: !alreadyLiked
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Internal server error: " + error.message
        });
    }
}
