import mongoose from "mongoose";

const messageSchema = new mongoose.Schema({
    consultationId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Consultation",
        required: true,
    },
    senderId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    senderRole: {
        type: String,
        enum: ["patient", "doctor"],
        required: true,
    },
    messageType: {
        type: String,
        enum: ["text", "audio"],
        default: "text",
    },
    content: {
        type: String,
        required: true,
    },
    timestamp: {
        type: Date,
        default: Date.now,
    },
}, { timestamps: true });

const Message = mongoose.model("Message", messageSchema);
export default Message;
