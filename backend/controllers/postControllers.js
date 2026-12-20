import Post from "../Models/Posts.js"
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