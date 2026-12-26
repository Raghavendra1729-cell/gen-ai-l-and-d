import { HttpError } from "@week2/shared/http";
import { requireId, requireText } from "@week2/shared/validate";
import { Rubric } from "../models/Rubric.js";
import { Submission } from "../models/Submission.js";

function readCriteria(value) {
  if (!Array.isArray(value) || value.length === 0 || value.length > 12) {
    throw new HttpError(400, "A rubric needs 1 to 12 criteria.");
  }
  const criteria = value.map((criterion) => ({
    name: requireText(criterion?.name, "Criterion name", 100),
    description: requireText(criterion?.description, "Criterion description", 500),
  }));
  const names = new Set(criteria.map((criterion) => criterion.name.toLowerCase()));
  if (names.size !== criteria.length) {
    throw new HttpError(400, "Criterion names must be different from each other.");
  }
  return criteria;
}

// Code is optional, so nothing or only spaces is saved as "". If it is sent it must be text.
function readCode(value) {
  if (value === undefined || value === null) return "";
  if (typeof value === "string" && !value.trim()) return "";
  return requireText(value, "Code excerpt", 20_000);
}

export async function listRubrics(_req, res) {
  res.json(await Rubric.find().sort({ createdAt: -1 }));
}

export async function createRubric(req, res) {
  const body = req.body ?? {};
  const rubric = await Rubric.create({
    title: requireText(body.title, "Title", 150),
    assignmentInstructions: requireText(body.assignmentInstructions, "Assignment instructions", 5000),
    criteria: readCriteria(body.criteria),
  });
  res.status(201).json(rubric);
}

export async function listSubmissions(_req, res) {
  res.json(await Submission.find().populate("rubricId", "title").sort({ createdAt: -1 }));
}

export async function createSubmission(req, res) {
  const body = req.body ?? {};
  const rubricId = requireId(body.rubricId, "Rubric ID");
  const fields = {
    projectName: requireText(body.projectName, "Project name", 150),
    summary: requireText(body.summary, "Summary", 5000),
    codeExcerpt: readCode(body.codeExcerpt),
  };
  if (!(await Rubric.exists({ _id: rubricId }))) throw new HttpError(404, "Rubric not found.");
  res.status(201).json(await Submission.create({ rubricId, ...fields }));
}
