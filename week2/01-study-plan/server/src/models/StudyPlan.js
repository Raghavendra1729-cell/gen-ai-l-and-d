import mongoose from "mongoose";

export const PLAN_MAX_LENGTH = 50_000;

const studyPlanSchema = new mongoose.Schema(
  {
    goalId: { type: mongoose.Schema.Types.ObjectId, ref: "StudyGoal", required: true, index: true },
    title: { type: String, required: true, maxlength: 140 },
    generatedPlan: { type: String, required: true, maxlength: PLAN_MAX_LENGTH },
    source: { type: String, enum: ["manual", "ai"], required: true },
    // Bonus: the ID of the preview this plan came from. Unique, so one preview is saved only once.
    previewId: { type: String },
  },
  { timestamps: true }
);

studyPlanSchema.index(
  { previewId: 1 },
  { unique: true, partialFilterExpression: { previewId: { $type: "string" } } }
);

export const StudyPlan = mongoose.model("StudyPlan", studyPlanSchema);
