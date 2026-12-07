import { tool } from "langchain";
import { z } from "zod";
import {
  addExpense,
  getBudgetStatus,
  getCategoryExpenses,
  getExpenseBreakdown,
  getTotalExpenses,
} from "./service.js";

/**
 * Gemini v1beta function calling rejects OBJECT schemas with empty `properties: {}`.
 * Including a single optional flag keeps `tool.invoke({})` 100% valid while ensuring
 * Gemini receives a non-empty `parameters.properties` map.
 */
export const emptyObjectSchema = z.object({
  includeSummary: z
    .boolean()
    .optional()
    .describe("Optional flag (not required); omit or pass {} to retrieve the standard result"),
});

export const categoryExpensesSchema = z.object({
  category: z
    .string()
    .trim()
    .min(1, "category must not be empty")
    .describe(
      "Expense category name, e.g., food, travel, shopping, entertainment, utilities"
    ),
});

export const budgetStatusSchema = z.object({
  proposedAmount: z
    .number()
    .finite("proposedAmount must be finite")
    .positive("proposedAmount must be a positive number")
    .max(1_000_000_000, "proposedAmount exceeds maximum allowed value")
    .optional()
    .describe(
      "Optional proposed extra spending amount in INR to check affordability against remaining budget"
    ),
});

export const addExpenseSchema = z.object({
  category: z
    .string()
    .trim()
    .min(1, "category must not be empty")
    .max(60, "category must be at most 60 characters")
    .describe("Expense category name (e.g., food, travel, shopping)"),
  amount: z
    .number()
    .finite("amount must be finite")
    .positive("amount must be a positive number")
    .max(1_000_000_000, "amount exceeds maximum allowed value")
    .describe("Expense amount in INR (must be strictly positive)"),
  userConfirmed: z
    .boolean()
    .describe("Whether the user explicitly asked and confirmed to record this new expense"),
});

/**
 * Builds the 4 required expense tools + bonus add_expense tool bound to a store.
 * `isMutationAuthorized` is checked in application code (not just prompt instructions).
 */
export function createExpenseTools(
  store,
  { isMutationAuthorized = () => false, logger = console.log } = {}
) {
  const getTotalExpensesTool = tool(
    async () => {
      logger("[05-expense-assistant][TOOL] get_total_expenses called", {});
      const result = getTotalExpenses(store);
      logger("[05-expense-assistant][TOOL] get_total_expenses result:", result);
      return JSON.stringify(result);
    },
    {
      name: "get_total_expenses",
      description:
        "Calculate the total expenditure in INR across all recorded expenses for the current month. Call with {}.",
      schema: emptyObjectSchema,
    }
  );

  const getCategoryExpensesTool = tool(
    async ({ category }) => {
      logger("[05-expense-assistant][TOOL] get_category_expenses called:", { category });
      const result = getCategoryExpenses(store, category);
      logger("[05-expense-assistant][TOOL] get_category_expenses result:", result);
      return JSON.stringify(result);
    },
    {
      name: "get_category_expenses",
      description:
        "Calculate total expenditure in INR for a specific expense category (returns not-found details if the category has no records).",
      schema: categoryExpensesSchema,
    }
  );

  const getExpenseBreakdownTool = tool(
    async () => {
      logger("[05-expense-assistant][TOOL] get_expense_breakdown called", {});
      const result = getExpenseBreakdown(store);
      logger("[05-expense-assistant][TOOL] get_expense_breakdown result:", result);
      return JSON.stringify(result);
    },
    {
      name: "get_expense_breakdown",
      description:
        "Return monthly spending grouped and sorted by category in INR, including percentage shares and the highest spending category. Call with {}.",
      schema: emptyObjectSchema,
    }
  );

  const getBudgetStatusTool = tool(
    async ({ proposedAmount }) => {
      logger("[05-expense-assistant][TOOL] get_budget_status called:", {
        proposedAmount: proposedAmount ?? null,
      });
      const result = getBudgetStatus(store, proposedAmount);
      logger("[05-expense-assistant][TOOL] get_budget_status result:", result);
      return JSON.stringify(result);
    },
    {
      name: "get_budget_status",
      description:
        "Return the monthly budget, total spent, and remaining balance in INR. Optionally pass proposedAmount to check whether an additional purchase fits in the remaining budget and by how much it would exceed it.",
      schema: budgetStatusSchema,
    }
  );

  const addExpenseTool = tool(
    async ({ category, amount, userConfirmed }) => {
      const authorized = Boolean(isMutationAuthorized());
      logger("[05-expense-assistant][TOOL] add_expense called:", {
        category,
        amount,
        userConfirmed,
        authorized,
      });
      const result = addExpense(store, {
        category,
        amount,
        authorized,
        userConfirmed,
      });
      logger("[05-expense-assistant][TOOL] add_expense result:", result);
      return JSON.stringify(result);
    },
    {
      name: "add_expense",
      description:
        "Bonus tool: Record a new positive expense in INR into in-memory data. Only call when the user explicitly requests adding an expense; application-level authorization is strictly enforced and changes reset on server restart.",
      schema: addExpenseSchema,
    }
  );

  return {
    getTotalExpensesTool,
    getCategoryExpensesTool,
    getExpenseBreakdownTool,
    getBudgetStatusTool,
    addExpenseTool,
    allTools: [
      getTotalExpensesTool,
      getCategoryExpensesTool,
      getExpenseBreakdownTool,
      getBudgetStatusTool,
      addExpenseTool,
    ],
  };
}
