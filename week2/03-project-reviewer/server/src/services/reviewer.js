import { askModel } from "@week2/shared/llm";
import { buildReviewerPrompt, buildReviewerSystemPrompt } from "../prompts/reviewerPrompt.js";

export function draftFeedback(generate, rubric, submission) {
  return askModel(generate, {
    system: buildReviewerSystemPrompt(rubric),
    user: buildReviewerPrompt(submission),
  });
}
