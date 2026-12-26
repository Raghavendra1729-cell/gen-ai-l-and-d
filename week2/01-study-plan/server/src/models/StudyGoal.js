import mongoose from "mongoose";

const studyGoalSchema = new mongoose.Schema(
  {
    subject: { type: String, required: true, trim: true, maxlength: 120 },
    topics: { type: [String], required: true },
    deadline: { type: Date, required: true },
    hoursPerDay: { type: Number, required: true, min: 0.5, max: 24 },
    proficiency: {
      type: String,
      enum: ["Beginner", "Intermediate", "Advanced"],
      required: true,
    },
  },
  { timestamps: true }
);

export const StudyGoal = mongoose.model("StudyGoal", studyGoalSchema);
