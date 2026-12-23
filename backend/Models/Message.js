
import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
    {
        senderId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        receiverId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        text: {
            type: String,
            trim: true,
            default: ""
        },

        media: {
            url: {
                type: String,
                default: ""
            },
            type: {
                type: String,
                enum: ["image", "video", "file", ""],
                default: ""
            },
            name: {
                type: String,
                default: ""
            }
        },

        isRead: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: true
    }
);

const Message = mongoose.model("Message", messageSchema);

export default Message;
