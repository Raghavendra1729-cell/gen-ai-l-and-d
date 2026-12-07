import { z } from "zod";

const trimmedRequiredString = (fieldName, maxLength) =>
  z
    .string({ error: `${fieldName} must be a non-empty string` })
    .trim()
    .min(1, `${fieldName} must not be empty`)
    .max(maxLength, `${fieldName} must be at most ${maxLength} characters`);

export const careerAnalyzeSchema = z.object({
  targetRole: trimmedRequiredString("targetRole", 150),
  currentSkills: z
    .array(
      z
        .string({ error: "Each item in currentSkills must be a string" })
        .trim()
        .min(1, "currentSkills must not contain empty strings")
        .max(100, "Each skill must be at most 100 characters"),
      { error: "currentSkills must be an array of strings" }
    )
    .max(50, "currentSkills must contain at most 50 items"),
  experienceLevel: trimmedRequiredString("experienceLevel", 100),
  location: trimmedRequiredString("location", 150),
  // Bonus: optional weeksAvailable to customize roadmap duration (defaults to 4 weeks)
  weeksAvailable: z
    .number({ error: "weeksAvailable must be an integer between 1 and 52" })
    .int("weeksAvailable must be an integer")
    .min(1, "weeksAvailable must be at least 1")
    .max(52, "weeksAvailable must be at most 52")
    .optional(),
});

export function validateCareerAnalyzeInput(body) {
  return careerAnalyzeSchema.safeParse(body);
}
