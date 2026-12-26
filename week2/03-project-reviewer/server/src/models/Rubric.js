import mongoose from "mongoose";

const rubricSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, maxlength: 150 },
    assignmentInstructions: { type: String, required: true, maxlength: 5000 },
    criteria: [
      {
        _id: false,
        name: { type: String, required: true, maxlength: 100 },
        description: { type: String, required: true, maxlength: 500 },
      },
    ],
  },
  { timestamps: true }
);

export const Rubric = mongoose.model("Rubric", rubricSchema);
