import { z } from "zod";

export const expenseChatSchema = z.object({
  prompt: z
    .string({ error: "prompt must be a non-empty string" })
    .trim()
    .min(1, "prompt must not be empty")
    .max(2000, "prompt must be at most 2000 characters"),
  // bonus: caller must set this to true before add_expense can change data
  allowExpenseMutation: z
    .boolean({ error: "allowExpenseMutation must be a boolean when provided" })
    .optional()
    .default(false),
});

export function validateExpenseChatInput(body) {
  return expenseChatSchema.safeParse(body);
}
