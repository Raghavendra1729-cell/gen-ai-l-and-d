import { z } from "zod";

export const helpdeskChatSchema = z.object({
  prompt: z
    .string({ error: "prompt must be a non-empty string" })
    .trim()
    .min(1, "prompt must not be empty")
    .max(2000, "prompt must be at most 2000 characters"),
});

export function validateHelpdeskInput(body) {
  return helpdeskChatSchema.safeParse(body);
}
