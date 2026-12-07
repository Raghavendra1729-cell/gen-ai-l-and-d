import { z } from "zod";

const trimmedRequiredString = (fieldName, maxLength) =>
  z
    .string({ error: `${fieldName} must be a non-empty string` })
    .trim()
    .min(1, `${fieldName} must not be empty`)
    .max(maxLength, `${fieldName} must be at most ${maxLength} characters`);

export const interviewEvaluationSchema = z.object({
  topic: trimmedRequiredString("topic", 200),
  difficulty: trimmedRequiredString("difficulty", 60),
  question: trimmedRequiredString("question", 2000),
  candidateAnswer: trimmedRequiredString("candidateAnswer", 6000),
  // Bonus: optional reference answer; if supplied, must be a non-empty string
  referenceAnswer: z
    .string({ error: "referenceAnswer must be a non-empty string when provided" })
    .trim()
    .min(1, "referenceAnswer must not be empty when provided")
    .max(6000, "referenceAnswer must be at most 6000 characters")
    .optional(),
});

export function validateInterviewInput(body) {
  return interviewEvaluationSchema.safeParse(body);
}
