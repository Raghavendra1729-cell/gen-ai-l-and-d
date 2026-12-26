import { randomUUID } from "node:crypto";
import { HttpError } from "@week2/shared/http";
import { requireId, requireText } from "@week2/shared/validate";
import { StudyGoal } from "../models/StudyGoal.js";
import { PLAN_MAX_LENGTH, StudyPlan } from "../models/StudyPlan.js";
import { generateStudyPlan } from "../services/planner.js";
import { getSchedule } from "../services/schedule.js";

async function findGoal(goalId) {
  const goal = await StudyGoal.findById(requireId(goalId, "Goal ID"));
  if (!goal) throw new HttpError(404, "Study goal not found.");
  return goal;
}

function readPreviewId(value) {
  if (value === undefined) return undefined;
  if (typeof value !== "string" || !/^[a-f\d-]{36}$/i.test(value)) {
    throw new HttpError(400, "Preview ID is not valid.");
  }
  return value;
}

export async function listPlans(_req, res) {
  res.json(await StudyPlan.find().populate("goalId", "subject").sort({ createdAt: -1 }));
}

// Calls the model and sends the text back. Nothing is written to MongoDB here.
export function previewPlan(generate) {
  return async (req, res) => {
    const goal = await findGoal(req.body?.goalId);
    const schedule = getSchedule(goal);
    const generatedPlan = await generateStudyPlan(generate, goal, schedule);
    if (generatedPlan.length > PLAN_MAX_LENGTH) {
      throw new HttpError(502, "The AI plan was too long. Please try again.");
    }

    res.json({
      goalId: goal.id,
      ...schedule,
      goalVersion: goal.updatedAt.toISOString(),
      generatedPlan,
      previewId: randomUUID(),
    });
  };
}

// Saves the text the student approved. The model is not called again.
export async function confirmPlan(req, res) {
  const { goalId, goalVersion, days: previewDays } = req.body ?? {};
  const generatedPlan = requireText(req.body?.generatedPlan, "Plan text", PLAN_MAX_LENGTH);
  const previewId = readPreviewId(req.body?.previewId);
  if (typeof goalVersion !== "string" || Number.isNaN(Date.parse(goalVersion))) {
    throw new HttpError(400, "Goal version is missing or not valid.");
  }

  const goal = await findGoal(goalId);
  if (goal.updatedAt.toISOString() !== goalVersion) {
    throw new HttpError(409, "The goal changed after this preview. Create a new preview.");
  }
  // The deadline may have passed since the preview. Also, a preview from yesterday has a day too many.
  const { days } = getSchedule(goal);
  if (previewDays !== undefined && previewDays !== days) {
    throw new HttpError(409, "The number of days left changed after this preview. Create a new preview.");
  }

  try {
    const plan = await StudyPlan.create({
      goalId: goal._id,
      title: `AI plan: ${goal.subject}`,
      generatedPlan,
      source: "ai",
      previewId,
    });
    res.status(201).json(plan);
  } catch (error) {
    // 11000 is MongoDB's duplicate key error: this preview is already saved
    if (error.code !== 11000) throw error;
    throw new HttpError(409, "This preview is already saved.");
  }
}

export async function deletePlan(req, res) {
  const plan = await StudyPlan.findByIdAndDelete(requireId(req.params.id, "Plan ID"));
  if (!plan) throw new HttpError(404, "Plan not found.");
  res.status(204).end();
}
