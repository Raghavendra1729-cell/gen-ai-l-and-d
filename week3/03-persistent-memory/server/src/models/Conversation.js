import mongoose from "mongoose";

export const TITLE_MAX_LENGTH = 100;

const conversationSchema = new mongoose.Schema(
  {
    // the ID comes from the client, so it is a string and not an ObjectId
    _id: { type: String, required: true },
    title: { type: String, required: true, maxlength: TITLE_MAX_LENGTH },
  },
  { timestamps: true }
);

export const Conversation = mongoose.model("Conversation", conversationSchema);
