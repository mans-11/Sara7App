import mongoose, { Schema } from "mongoose";

const messageSchema = new mongoose.Schema(

    {
        content: {
            type: String,
            required: true,
            minLength: [2, "message must be at least 2 characters long"],
            maxength: [500, "message must be at most 500 characters long"],
        },
        reciverId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: "User",
        },


    },
    { timestamps: true }
);
const MessageModel =
    mongoose.models.Message || mongoose.model("Message", messageSchema);
export default MessageModel;
