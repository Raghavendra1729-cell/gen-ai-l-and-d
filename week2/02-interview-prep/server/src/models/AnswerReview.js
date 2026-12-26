import mongoose from "mongoose";

const answerReviewSchema = new mongoose.Schema(
  {
    profileId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "InterviewProfile",
      required: true,
      index: true,
    },
    question: { type: String, required: true, maxlength: 2000 },
    answer: { type: String, required: true, maxlength: 8000 },
    rubric: { type: String, enum: ["conceptual", "coding"], required: true },
    feedback: { type: String, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const AnswerReview = mongoose.model("AnswerReview", answerReviewSchema);
