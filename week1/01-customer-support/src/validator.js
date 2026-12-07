import { z } from "zod";

export const ALLOWED_TONES = Object.freeze(["professional", "friendly", "apologetic"]);

const trimmedRequiredString = (fieldName, maxLength) =>
  z
    .string({
      error: `${fieldName} must be a non-empty string`,
    })
    .trim()
    .min(1, `${fieldName} must not be empty`)
    .max(maxLength, `${fieldName} must be at most ${maxLength} characters`);

export const supportReplySchema = z.object({
  customerName: trimmedRequiredString("customerName", 120),
  complaint: trimmedRequiredString("complaint", 4000),
  tone: z
    .string({ error: "tone must be a string" })
    .trim()
    .toLowerCase()
    .refine((val) => ALLOWED_TONES.includes(val), {
      message: `tone must be one of: ${ALLOWED_TONES.join(", ")}`,
    }),
});

export function validateSupportReplyInput(body) {
  return supportReplySchema.safeParse(body);
}
