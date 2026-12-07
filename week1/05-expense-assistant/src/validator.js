import { z } from "zod";

export const expenseChatSchema = z.object({
  prompt: z
    .string({ error: "prompt must be a non-empty string" })
    .trim()
    .min(1, "prompt must not be empty")
    .max(2000, "prompt must be at most 2000 characters"),
  // Bonus: explicit application-level authorization flag for add_expense mutations
  allowExpenseMutation: z
    .boolean({ error: "allowExpenseMutation must be a boolean when provided" })
    .optional()
    .default(false),
});

export function validateExpenseChatInput(body) {
  return expenseChatSchema.safeParse(body);
}
