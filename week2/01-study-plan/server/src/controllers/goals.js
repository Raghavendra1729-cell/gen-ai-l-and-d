import { HttpError } from "@week2/shared/http";
import { requireId, requireOneOf, requireText, requireTextList } from "@week2/shared/validate";
import { StudyGoal } from "../models/StudyGoal.js";
import { StudyPlan } from "../models/StudyPlan.js";

function readDeadline(value) {
  const date = new Date(`${value}T00:00:00.000Z`);
  // the second check catches dates like 2026-02-31, which JavaScript moves to March
  if (
    typeof value !== "string" ||
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== value
  ) {
    throw new HttpError(400, "Deadline must be a real date like 2026-12-31.");
  }
  return date;
}

function readGoal(body = {}) {
  const { hoursPerDay } = body;
  if (typeof hoursPerDay !== "number" || !(hoursPerDay >= 0.5 && hoursPerDay <= 24)) {
    throw new HttpError(400, "Hours per day must be a number from 0.5 to 24.");
  }
  return {
    subject: requireText(body.subject, "Subject", 120),
    topics: requireTextList(body.topics, "Topics", { maxItems: 30, maxLength: 100 }),
    deadline: readDeadline(body.deadline),
    hoursPerDay,
    proficiency: requireOneOf(body.proficiency, "Proficiency", [
      "Beginner",
      "Intermediate",
      "Advanced",
    ]),
  };
}

export async function listGoals(_req, res) {
  res.json(await StudyGoal.find().sort({ createdAt: -1 }));
}

export async function createGoal(req, res) {
  res.status(201).json(await StudyGoal.create(readGoal(req.body)));
}

export async function updateGoal(req, res) {
  const id = requireId(req.params.id, "Goal ID");
  const goal = await StudyGoal.findByIdAndUpdate(id, readGoal(req.body), {
    returnDocument: "after",
    runValidators: true,
  });
  if (!goal) throw new HttpError(404, "Study goal not found.");
  res.json(goal);
}

export async function deleteGoal(req, res) {
  const id = requireId(req.params.id, "Goal ID");
  if (await StudyPlan.exists({ goalId: id })) {
    throw new HttpError(409, "Delete the plans of this goal first.");
  }
  const goal = await StudyGoal.findByIdAndDelete(id);
  if (!goal) throw new HttpError(404, "Study goal not found.");
  res.status(204).end();
}
