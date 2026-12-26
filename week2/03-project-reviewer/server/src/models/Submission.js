import mongoose from "mongoose";

const submissionSchema = new mongoose.Schema(
  {
    rubricId: { type: mongoose.Schema.Types.ObjectId, ref: "Rubric", required: true },
    projectName: { type: String, required: true, maxlength: 150 },
    summary: { type: String, required: true, maxlength: 5000 },
    codeExcerpt: { type: String, default: "", maxlength: 20_000 },
    status: { type: String, enum: ["pending", "reviewed"], default: "pending" },
  },
  { timestamps: true }
);

export const Submission = mongoose.model("Submission", submissionSchema);
