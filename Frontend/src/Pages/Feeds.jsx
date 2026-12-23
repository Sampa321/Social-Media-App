import React, { useState, useEffect } from 'react';
import { Loader2, Users, ImageIcon, Plus, Trash2, Heart, MessageCircle, Pencil, X, CornerDownRight } from 'lucide-react';
import { apiRequest } from '../Service/api';
import { useNavigate } from "react-router-dom";

export default function Feeds() {
    const [posts, setPosts] = useState([]);
    const [user, setUser] = useState({});

    const currentUserId = user._id || user.id;

    const [desc, setDesc] = useState("");
    const [image, setImage] = useState(null);
    const [preview, setPreview] = useState("");
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState("");
    const [editingPostId, setEditingPostId] = useState(null);

    const [openComments, setOpenComments] = useState({});
    const [comments, setComments] = useState({});
    const [commentText, setCommentText] = useState({});
    const [commentLoading, setCommentLoading] = useState({});
    const [editingCommentId, setEditingCommentId] = useState(null);
    const [editCommentText, setEditCommentText] = useState("");


    const [replyText, setReplyText] = useState({});
    const [replyingTo, setReplyingTo] = useState(null);


    
    // Fetch logged-in user and all feed posts
    useEffect(() => {
        async function fetchData() {
            try {
                const [profileData, feedData] = await Promise.all([
                    apiRequest("/user/profile"),
                    apiRequest("/post/posts")
                ]);

                if (profileData.success) {
                    setUser(profileData.user);
                }

                if (feedData.success) {
                    setPosts(feedData.posts || feedData.Feedposts || []);
                } else {
                    setError(feedData.message || "Unable to fetch posts");
                }

            } catch (error) {
                console.log(error);
                setError(error.message);
            } finally {
                setLoading(false);
            }
        }

        fetchData();
    }, []);



    useEffect(() => {
        if (!image) {
            return;
        }

        const imageUrl = URL.createObjectURL(image);
        setPreview(imageUrl);

        return () => URL.revokeObjectURL(imageUrl);
    }, [image]);


    function startEdit(post) {
        setEditingPostId(post._id);
        setDesc(post.desc || "");
        setImage(null);
        setPreview(post.image || "");

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    }


    const navigate = useNavigate();

function openUserProfile(author) {
    const authorId = author?._id || author;

    if (authorId) {
        navigate(`/users/${authorId}`);
    }
}


    // Create a new post
    async function createPost(e) {
        e.preventDefault();

        if (!desc.trim() && !image && !preview) {
            alert("Please write something or add an image!");
            return;
        }

        try {
            setUploading(true);

            const formData = new FormData();
            formData.append("desc", desc.trim());

            if (image) {
                formData.append("image", image);
            }

            let data;

            // Update existing post
            if (editingPostId) {
                formData.append("postId", editingPostId);

                data = await apiRequest("/post/update", {
                    method: "PATCH",
                    body: formData
                });

                if (data.success) {
                    setPosts(prev =>
                        prev.map(post =>
                            post._id === editingPostId
                                ? {
                                    ...post,
                                    ...data.post,
                                    userId: post.userId
                                }
                                : post
                        )
                    );

                    alert("Post updated successfully!");
                }
            }

            // Create new post
            else {
                data = await apiRequest("/post/upload", {
                    method: "POST",
                    body: formData
                });

                if (data.success) {
                    setPosts(prev => [
                        {
                            ...data.post,
                            userId: user
                        },
                        ...prev
                    ]);

                    alert("Post uploaded successfully!");
                }
            }

            if (data.success) {
                setEditingPostId(null);
                setDesc("");
                setImage(null);
                setPreview("");
            } else {
                alert(data.message || "Something went wrong!");
            }

        } catch (error) {
            console.error("Post error:", error);
            alert(error.message);
        } finally {
            setUploading(false);
        }
    }

    // Like or unlike a post
    async function handleLike(postId) {
        try {
            const data = await apiRequest("/post/like", {
                method: "PATCH",
                body: JSON.stringify({ postId })
            });

            if (data.success) { 

                setPosts(prev =>
                    prev.map(post => {
                        if (post._id !== postId) return post;

                        const likes = post.likes || [];
                        const alreadyLiked = likes.some(
                            id => String(id?._id || id) === String(currentUserId)
                        );

                        return {
                            ...post,
                            likes: alreadyLiked
                                ? post.likes.filter(
                                    id => String(id?._id || id) !== String(currentUserId)
                                )
                                : [...likes, currentUserId]
                        };
                    })
                );
            } else {
                alert(data.message || "Unable to like post");
            }

        } catch (error) {
            console.log(error);
            alert(error.message);
        }
    }

    // Delete own post
    async function handleDelete(postId) {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this post?"
        );

        if (!confirmDelete) return;

        try {
            const data = await apiRequest("/post/delete", {
                method: "DELETE",
                body: JSON.stringify({ postId })
            });

            if (data.success) {
                setPosts(prev =>
                    prev.filter(post => post._id !== postId)
                );

                alert("Post deleted successfully!");
            } else {
                alert(data.message || "Unable to delete post");
            }

        } catch (error) {
            console.log(error);
            alert(error.message);
        }
    }


    // Fetch comments for a post
    async function fetchComments(postId) {
        try {
            const data = await apiRequest(`/post/comments/${postId}`);

            if (data.success) {
                setComments(prev => ({
                    ...prev,
                    [postId]: data.comments || []
                }));
            }
        } catch (error) {
            console.error("Fetch comments error:", error);
        }
    }

    // Open or close comments
    async function toggleComments(postId) {
        const isOpen = openComments[postId];

        setOpenComments(prev => ({
            ...prev,
            [postId]: !isOpen
        }));

        if (!isOpen && !comments[postId]) {
            await fetchComments(postId);
        }
    }

    // Add a comment
    async function handleAddComment(postId) {
        const text = commentText[postId]?.trim();

        if (!text) return;

        try {
            setCommentLoading(prev => ({
                ...prev,
                [postId]: true
            }));

            const data = await apiRequest("/post/comment", {
                method: "POST",
                body: JSON.stringify({
                    postId,
                    text
                })
            });

            if (data.success) {
                setComments(prev => ({
                    ...prev,
                    [postId]: [
                        ...(prev[postId] || []),
                        data.comment
                    ]
                }));

                setCommentText(prev => ({
                    ...prev,
                    [postId]: ""
                }));
            } else {
                alert(data.message || "Unable to add comment");
            }
        } catch (error) {
            console.error("Add comment error:", error);
            alert(error.message);
        } finally {
            setCommentLoading(prev => ({
                ...prev,
                [postId]: false
            }));
        }
    }



    async function handleReply(postId, commentId) {
        const text = replyText[commentId]?.trim();

        if (!text) return;

        try {
            setCommentLoading(prev => ({
                ...prev,
                [commentId]: true
            }));

            const data = await apiRequest("/post/comment/reply", {
                method: "POST",
                body: JSON.stringify({
                    postId,
                    commentId,
                    text
                })
            });

            if (data.success) {
                setComments(prev => ({
                    ...prev,
                    [postId]: [
                        ...(prev[postId] || []),
                        data.reply
                    ]
                }));

                setReplyText(prev => ({
                    ...prev,
                    [commentId]: ""
                }));

                setReplyingTo(null);
            } else {
                alert(data.message || "Unable to reply");
            }
        } catch (error) {
            console.error("Reply error:", error);
            alert(error.message);
        } finally {
            setCommentLoading(prev => ({
                ...prev,
                [commentId]: false
            }));
        }
    }



    async function handleCommentLike(postId, commentId) {
        try {
            const data = await apiRequest("/post/comment/like", {
                method: "PATCH",
                body: JSON.stringify({
                    postId,
                    commentId
                })
            });

            if (data.success) {
                setComments(prev => ({
                    ...prev,
                    [postId]: (prev[postId] || []).map(comment =>
                        String(comment._id) === String(commentId)
                            ? {
                                ...comment,
                                likes: data.likes
                            }
                            : comment
                    )
                }));
            } else {
                alert(data.message || "Unable to like comment");
            }
        } catch (error) {
            console.error("Comment like error:", error);
            alert(error.message);
        }
    }


    // edit comment
    const handleEditComment = async (postId, commentId) => {
        if (!editCommentText.trim()) return;

        try {
            const data = await apiRequest("/post/comment/edit", {
                method: "PATCH",
                body: JSON.stringify({
                    postId,
                    commentId,
                    text: editCommentText
                })
            });

            if (data.success) {
                setComments(prev => ({
                    ...prev,
                    [postId]: prev[postId].map(comment =>
                        String(comment._id) === String(commentId)
                            ? { ...comment, text: editCommentText.trim() }
                            : comment
                    )
                }));

                setEditingCommentId(null);
                setEditCommentText("");
            }
        } catch (error) {
            console.error("Edit comment error:", error);
        }
    };

    // Delete your own comment
    async function handleDeleteComment(postId, commentId) {
        try {
            const data = await apiRequest("/post/comment/delete", {
                method: "DELETE",
                body: JSON.stringify({
                    postId,
                    commentId
                })
            });

            if (data.success) {
                setComments(prev => ({
                    ...prev,
                    [postId]: (prev[postId] || []).filter(
                        comment => comment._id !== commentId
                    )
                }));
            } else {
                alert(data.message || "Unable to delete comment");
            }
        } catch (error) {
            console.error("Delete comment error:", error);
            alert(error.message);
        }
    }


    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950">
                <Loader2 className="animate-spin text-indigo-600" size={40} />
            </div>
        );
    }




    const renderComment = (comment, postId, depth = 0) => {
    const commentUser = comment.userId || {};

    const replies = (comments[postId] || []).filter(
        reply =>
            String(reply.parentComment) === String(comment._id)
    );

    return (
        <div key={comment._id} className="mb-4">

            {/* Comment */}
            <div
                className="flex items-start gap-3"
                style={{
                    marginLeft: `${Math.min(depth, 5) * 24}px`
                }}
            >
                <img
                    src={commentUser.image || "/default-avatar.png"}
                    alt=""
                    className="w-9 h-9 rounded-full object-cover"
                />

                <div className="flex-1 min-w-0">

                    <div className="bg-gray-100 dark:bg-gray-800 rounded-xl p-3">
                        <p className="font-semibold">
                            {commentUser.name}
                        </p>

                        <p className="break-words">
                            {comment.text}
                        </p>
                    </div>

                    {/* Like and Reply */}
                    <div className="flex gap-4 mt-2 text-sm">

                        <button
    onClick={() => handleCommentLike(postId, comment._id)}
    className={`flex items-center gap-1 font-medium transition ${
        comment.likes?.some(
            id => String(id?._id || id) === String(currentUserId)
        )
            ? "text-red-500"
            : "text-gray-500 hover:text-red-500"
    }`}
>
    <Heart
        size={18}
        fill={
            comment.likes?.some(
                id => String(id?._id || id) === String(currentUserId)
            )
                ? "currentColor"
                : "none"
        }
    />

    {comment.likes?.length || 0} Like
</button>

                        <button
                            onClick={() =>
                                setReplyingTo(
                                    replyingTo === comment._id
                                        ? null
                                        : comment._id
                                )
                            }
                            className="font-medium text-gray-500"
                        >
                            Reply
                        </button>

                    </div>

                    {/* Reply Input */}
                    {replyingTo === comment._id && (
                        <div className="flex gap-2 mt-3">

                            <input
                                type="text"
                                value={replyText[comment._id] || ""}
                                onChange={e =>
                                    setReplyText(prev => ({
                                        ...prev,
                                        [comment._id]: e.target.value
                                    }))
                                }
                                placeholder={`Reply to ${commentUser.name}...`}
                                className="flex-1 min-w-0 border rounded-lg px-3 py-2 dark:bg-gray-900"
                            />

                            <button
                                onClick={() =>
                                    handleReply(postId, comment._id)
                                }
                                className="bg-blue-500 text-white px-3 rounded-lg"
                            >
                                Send
                            </button>

                        </div>
                    )}

                </div>
            </div>

            {/* Nested Replies */}
            {replies.length > 0 && (
                <div className="mt-3 border-l-2 border-gray-300 dark:border-gray-700">
                    {replies.map(reply =>
                        renderComment(reply, postId, depth + 1)
                    )}
                </div>
            )}

        </div>
    );
};

    return (
        <div className="min-h-screen bg-gray-100 px-4 py-8 text-gray-900 dark:bg-gray-950 dark:text-white transition-colors duration-300">

            <div className="mx-auto max-w-6xl">

                {/* Page Heading */}
                <div className="mb-8">
                    <h1 className="text-3xl font-extrabold sm:text-4xl">
                        Meetly <span className="text-indigo-600">Feeds</span>
                    </h1>

                    <p className="mt-2 text-gray-500 dark:text-gray-400">
                        Discover what your friends are sharing today.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
                    {/* Main Feed */}
                    <section className="space-y-6 lg:col-span-2">

                        {/* Create Post Card */}
                        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:p-6">

                            <div className="mb-5 flex items-center gap-3">
                                <img
    src={
        user.image ||
        "https://cdn-icons-png.flaticon.com/512/149/149071.png"
    }
    alt="Author"
    onClick={() => openUserProfile(user)}
    className="h-12 w-12 rounded-full object-cover cursor-pointer hover:opacity-80"
/>

                                <div>
                                    <h3 className="font-bold">
                                        {editingPostId ? "Edit your post" : user.name || "Create a post"}
                                    </h3>

                                    <p className="text-xs text-gray-500 dark:text-gray-400">
                                        Share something with your friends
                                    </p>
                                </div>
                            </div>

                            <form onSubmit={createPost}>

                                <textarea
                                    value={desc}
                                    onChange={e => setDesc(e.target.value)}
                                    placeholder="What's on your mind?"
                                    rows={3}
                                    className="w-full resize-none rounded-xl border border-gray-200 bg-gray-50 p-4 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 dark:border-gray-700 dark:bg-gray-800 dark:focus:ring-indigo-500/20"
                                />

                                <div className="mt-4">
                                    <label
                                        htmlFor="postImage"
                                        className="mb-3 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white transition hover:bg-indigo-700"
                                    >
                                        <ImageIcon size={20} />
                                        Choose Image
                                    </label>

                                    <input
                                        id="postImage"
                                        type="file"
                                        accept="image/*"
                                        className="hidden"
                                        onChange={(e) => {
                                            const file = e.target.files[0];

                                            if (!file) return;

                                            if (file.size > 5 * 1024 * 1024) {
                                                alert("Image must be less than 5MB!");
                                                e.target.value = "";
                                                return;
                                            }

                                            setImage(file);
                                        }}
                                    />

                                    {preview && (
                                        <div className="mt-3">
                                            <img
                                                src={preview}
                                                alt="Post preview"
                                                className="max-h-72 w-full rounded-xl object-cover"
                                            />

                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setImage(null);
                                                    setPreview("");
                                                    document.getElementById("postImage").value = "";
                                                }}
                                                className="mt-2 text-sm font-semibold text-red-500"
                                            >
                                                Remove Image
                                            </button>
                                        </div>
                                    )}
                                </div>

                                <div className="mt-5 flex justify-end gap-3">

                                    {/* Cancel button */}
                                    {editingPostId && (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setEditingPostId(null);
                                                setDesc("");
                                                setImage(null);
                                                setPreview("");
                                                document.getElementById("postImage").value = "";
                                            }}
                                            className="flex items-center gap-2 rounded-xl border border-gray-300 px-5 py-3 font-semibold text-gray-600 hover:bg-gray-100 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
                                        >
                                            <X size={18} />
                                            Cancel
                                        </button>
                                    )}

                                    {/* Create / Update button */}
                                    <button
                                        type="submit"
                                        disabled={uploading}
                                        className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-3 font-semibold text-white shadow-md transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        {uploading ? (
                                            <Loader2 size={18} className="animate-spin" />
                                        ) : (
                                            <Plus size={18} />
                                        )}

                                        {uploading
                                            ? (editingPostId ? "Updating..." : "Posting...")
                                            : (editingPostId ? "Update Post" : "Create Post")}
                                    </button>

                                </div>

                            </form>
                        </div>

                        {/* Error Message */}
                        {error && (
                            <div className="rounded-xl bg-red-100 p-4 text-red-700 dark:bg-red-500/10 dark:text-red-400">
                                {error}
                            </div>
                        )}

                        {/* Posts */}
                        {posts.length === 0 && !error ? (
                            <div className="rounded-2xl border border-gray-200 bg-white p-10 text-center dark:border-gray-800 dark:bg-gray-900">
                                <Users size={45} className="mx-auto text-indigo-500" />

                                <h2 className="mt-4 text-xl font-bold">
                                    No posts yet!
                                </h2>

                                <p className="mt-2 text-gray-500 dark:text-gray-400">
                                    Be the first person to share something.
                                </p>
                            </div>
                        ) : (
                            posts.map(post => {
                                const author = post.userId || {};

                                const authorId = author._id || author;

                                const isOwner =
                                    String(authorId) === String(currentUserId);

                                const isLiked = post.likes?.some(
                                    id => String(id?._id || id) === String(currentUserId)
                                );

                                return (
                                    <article
                                        key={post._id}
                                        className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition hover:shadow-md dark:border-gray-800 dark:bg-gray-900"
                                    >

                                        {/* Post Header */}
                                        <div className="flex items-center justify-between p-5">

                                            <div className="flex min-w-0 items-center gap-3">
                                                <img onClick={() =>openUserProfile(author)}
                                                    src={
                                                        author.image ||
                                                        "https://cdn-icons-png.flaticon.com/512/149/149071.png"
                                                    }
                                                    alt="Author"
                                                    className="h-12 w-12 shrink-0 rounded-full object-cover"
                                                />

                                                <div className="min-w-0">
                                                    <h3
    onClick={() => openUserProfile(author)}
    className="truncate font-bold cursor-pointer hover:text-indigo-600"
>
    {author.name || "Meetly User"}
</h3>

                                                    <p className="text-xs text-gray-500 dark:text-gray-400">
                                                        {post.createdAt
                                                            ? new Date(post.createdAt).toLocaleString("en-IN", {
                                                                day: "numeric",
                                                                month: "short",
                                                                year: "numeric",
                                                                hour: "2-digit",
                                                                minute: "2-digit"
                                                            })
                                                            : "Recently"}
                                                    </p>
                                                </div>
                                            </div>

                                            {isOwner && (
                                                <div className="flex items-center gap-2">

                                                    <button
                                                        onClick={() => startEdit(post)}
                                                        className="rounded-lg p-2 text-indigo-600 hover:bg-indigo-50 dark:text-indigo-400"
                                                        title="Edit post"
                                                    >
                                                        <Pencil size={19} />
                                                    </button>

                                                    <button
                                                        onClick={() => handleDelete(post._id)}
                                                        className="rounded-lg p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10"
                                                        title="Delete post"
                                                    >
                                                        <Trash2 size={19} />
                                                    </button>

                                                </div>
                                            )}
                                        </div>

                                        {/* Post Description */}
                                        {post.desc && (
                                            <p className="whitespace-pre-wrap px-5 pb-4 leading-7">
                                                {post.desc}
                                            </p>
                                        )}

                                        {/* Post Image */}
                                        {post.image && (
                                            <img
                                                src={post.image}
                                                alt="Post"
                                                className="max-h-[500px] w-full bg-gray-100 object-contain dark:bg-gray-800"
                                            />
                                        )}

                                        {/* Post Actions */}
                                        <div className="flex items-center justify-between border-t border-gray-100 px-5 py-4 dark:border-gray-800">

                                            <button
                                                onClick={() => handleLike(post._id)}
                                                className={`flex items-center gap-2 font-semibold transition ${isLiked
                                                    ? "text-red-500"
                                                    : "text-gray-500 hover:text-red-500 dark:text-gray-400"
                                                    }`}
                                            >
                                                <Heart
                                                    size={21}
                                                    fill={isLiked ? "currentColor" : "none"}
                                                />

                                                {post.likes?.length || 0} Likes
                                            </button>

                                            <button
                                                onClick={() => toggleComments(post._id)}
                                                className="flex items-center gap-2 text-gray-500 hover:text-indigo-600 dark:text-gray-400"
                                            >
                                                <MessageCircle size={20} />
                                                <span>
                                                    {comments[post._id]?.length ?? post.comments?.length ?? 0} Comments
                                                </span>
                                            </button>
                                        </div>


                                        {openComments[post._id] && (
                                            <div className="border-t border-gray-100 p-5 dark:border-gray-800">

                                                {/* Add Comment */}
                                                <div className="flex gap-3">
                                                    <img onClick={() => openUserProfile(author)}
                                                        src={
                                                            user.image ||
                                                            "https://cdn-icons-png.flaticon.com/512/149/149071.png"
                                                        }
                                                        alt="Profile"
                                                        className="h-10 w-10 rounded-full object-cover"
                                                    />

                                                    <div className="flex-1">
                                                        <input
                                                            type="text"
                                                            value={commentText[post._id] || ""}
                                                            onChange={e =>
                                                                setCommentText(prev => ({
                                                                    ...prev,
                                                                    [post._id]: e.target.value
                                                                }))
                                                            }
                                                            placeholder="Write a comment..."
                                                            className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 outline-none focus:border-indigo-500 dark:border-gray-700 dark:bg-gray-800"
                                                            onKeyDown={e => {
                                                                if (e.key === "Enter") {
                                                                    e.preventDefault();
                                                                    handleAddComment(post._id);
                                                                }
                                                            }}
                                                        />

                                                        <button
                                                            onClick={() => handleAddComment(post._id)}
                                                            disabled={
                                                                commentLoading[post._id] ||
                                                                !commentText[post._id]?.trim()
                                                            }
                                                            className="mt-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                                                        >
                                                            {commentLoading[post._id]
                                                                ? "Posting..."
                                                                : "Post Comment"}
                                                        </button>
                                                    </div>
                                                </div>


                                                {/* Comments List */}
<div className="mt-5 space-y-4">

    {(comments[post._id] || [])
        .filter(comment => !comment.parentComment)
        .map(comment => renderComment(comment, post._id))}

</div>
                                            </div>
                                        )}
                                    </article>
                                );
                            })
                        )}

                    </section>
                </div>
            </div>
        </div>
    )
}



