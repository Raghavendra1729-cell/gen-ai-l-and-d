import mongoose from "mongoose";

export const LEVELS = ["Beginner", "Intermediate", "Advanced"];

const interviewProfileSchema = new mongoose.Schema(
  {
    role: { type: String, required: true, maxlength: 120 },
    experienceLevel: { type: String, enum: LEVELS, required: true },
    topics: { type: [String], required: true },
  },
  { timestamps: true }
);

export const InterviewProfile = mongoose.model("InterviewProfile", interviewProfileSchema);
