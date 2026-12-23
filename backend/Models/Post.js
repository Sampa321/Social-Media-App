
import mongoose from "mongoose";

const commentSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    text: {
        type: String,
        required: true,
        trim: true
    },

    // Null means a normal comment.
    // An ObjectId means this is a reply to that comment.
    parentComment: {
        type: mongoose.Schema.Types.ObjectId,
        default: null
    },

    // Users who liked this comment
    likes: {
        type: [mongoose.Schema.Types.ObjectId],
        ref: "User",
        default: []
    },

    createdAt: {
        type: Date,
        default: Date.now
    }
});

const postSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        desc: {
            type: String
        },

        image: {
            type: String
        },

        likes: {
            type: [mongoose.Schema.Types.ObjectId],
            default: []
        },

        comments: {
            type: [commentSchema],
            default: []
        }
    },
    {
        timestamps: true
    }
);

const postModel = mongoose.model("Post", postSchema);

export default postModel;
