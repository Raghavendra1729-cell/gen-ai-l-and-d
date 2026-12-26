import { HttpError } from "@week2/shared/http";
import { askModel } from "@week2/shared/llm";
import { buildEvaluatorPrompt, buildEvaluatorSystemPrompt } from "../prompts/evaluatorPrompt.js";
import { buildInterviewerPrompt, INTERVIEWER_SYSTEM_PROMPT } from "../prompts/interviewerPrompt.js";

export function countQuestions(text) {
  return text.split("\n").filter((line) => /^\s*\d+[.)]\s+\S/.test(line)).length;
}

// The prompt asks for an exact count, but only this check makes sure of it. One retry, then give up.
export async function generateQuestions(generate, profile, questionCount) {
  for (let attempt = 1; attempt <= 2; attempt += 1) {
    const text = await askModel(generate, {
      system: INTERVIEWER_SYSTEM_PROMPT,
      user: buildInterviewerPrompt(profile, questionCount),
    });
    if (countQuestions(text) === questionCount) return text;
    console.warn(`[model] wrong number of questions, attempt ${attempt}`);
  }
  throw new HttpError(502, "The AI service did not return the right number of questions. Please try again.");
}

export function reviewAnswer(generate, profile, { question, answer, rubric }) {
  return askModel(generate, {
    system: buildEvaluatorSystemPrompt(rubric),
    user: buildEvaluatorPrompt(profile, { question, answer }),
  });
}
