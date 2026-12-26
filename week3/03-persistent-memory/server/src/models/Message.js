import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
  {
    // ref is only a hint for Mongoose. MongoDB does not check that the conversation exists.
    conversationId: { type: String, ref: "Conversation", required: true },
    role: { type: String, enum: ["user", "assistant"], required: true },
    content: { type: String, required: true },
  },
  { timestamps: true }
);

// Finds one conversation and gives its messages already in order.
messageSchema.index({ conversationId: 1, createdAt: 1, _id: 1 });

export const Message = mongoose.model("Message", messageSchema);
