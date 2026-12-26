import { HttpError } from "@week2/shared/http";
import { requireOneOf, requireText } from "@week2/shared/validate";
import { AnswerReview } from "../models/AnswerReview.js";
import { PracticeSet } from "../models/PracticeSet.js";
import { RUBRICS } from "../prompts/evaluatorPrompt.js";
import { generateQuestions, reviewAnswer } from "../services/interview.js";
import { findProfile } from "./profiles.js";

export function createPracticeSet(generate) {
  return async (req, res) => {
    const { profileId, questionCount } = req.body ?? {};
    if (!Number.isInteger(questionCount) || questionCount < 1 || questionCount > 10) {
      throw new HttpError(400, "Question count must be a whole number from 1 to 10.");
    }
    const profile = await findProfile(profileId);

    const questionsText = await generateQuestions(generate, profile, questionCount);
    res.status(201).json(await PracticeSet.create({ profileId: profile._id, questionsText }));
  };
}

export function createReview(generate) {
  return async (req, res) => {
    const body = req.body ?? {};
    const input = {
      question: requireText(body.question, "Question", 2000),
      answer: requireText(body.answer, "Answer", 8000),
      rubric: requireOneOf(body.rubric ?? "conceptual", "Rubric", Object.keys(RUBRICS)),
    };
    const profile = await findProfile(body.profileId);

    const feedback = await reviewAnswer(generate, profile, input);
    res.status(201).json(await AnswerReview.create({ profileId: profile._id, ...input, feedback }));
  };
}
