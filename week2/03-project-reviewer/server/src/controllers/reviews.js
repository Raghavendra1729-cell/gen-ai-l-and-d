import { HttpError } from "@week2/shared/http";
import { requireId, requireText } from "@week2/shared/validate";
import { Review } from "../models/Review.js";
import { Rubric } from "../models/Rubric.js";
import { Submission } from "../models/Submission.js";
import { draftFeedback } from "../services/reviewer.js";

async function findSubmission(id) {
  const submission = await Submission.findById(requireId(id, "Submission ID"));
  if (!submission) throw new HttpError(404, "Submission not found.");
  return submission;
}

export async function listReviews(req, res) {
  const submission = await findSubmission(req.params.id);
  res.json(await Review.find({ submissionId: submission._id }).sort({ createdAt: -1 }));
}

// Always makes a new draft, so asking again never overwrites an older or approved review.
export function createReview(generate) {
  return async (req, res) => {
    const submission = await findSubmission(req.params.id);
    const rubric = await Rubric.findById(submission.rubricId);
    if (!rubric) throw new HttpError(404, "The rubric of this submission was not found.");

    const text = await draftFeedback(generate, rubric, submission);
    res.status(201).json(await Review.create({ submissionId: submission._id, draftFeedback: text }));
  };
}

export async function approveReview(req, res) {
  const id = requireId(req.params.id, "Review ID");
  const finalFeedback = requireText(req.body?.finalFeedback, "Final feedback", 20_000);

  const review = await Review.findById(id);
  if (!review) throw new HttpError(404, "Review not found.");

  // Changing pending to reviewed in one step means only one approval can win,
  // even if two requests come at the same moment.
  const claimed = await Submission.findOneAndUpdate(
    { _id: review.submissionId, status: "pending" },
    { status: "reviewed" }
  );
  if (!claimed) {
    throw new HttpError(409, "This submission already has an approved review.");
  }

  try {
    review.set({ finalFeedback, status: "approved" });
    await review.save();
  } catch (error) {
    // do not leave the submission marked as reviewed without an approved review
    await Submission.updateOne({ _id: review.submissionId }, { status: "pending" });
    throw error;
  }
  res.json(review);
}
