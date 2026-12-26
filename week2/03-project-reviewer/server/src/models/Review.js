import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
  {
    submissionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Submission",
      required: true,
      index: true,
    },
    // what the model wrote, never edited afterwards
    draftFeedback: { type: String, required: true },
    // what the instructor approved, empty until then
    finalFeedback: { type: String, maxlength: 20_000 },
    status: { type: String, enum: ["draft", "approved"], default: "draft" },
  },
  { timestamps: true }
);

export const Review = mongoose.model("Review", reviewSchema);
