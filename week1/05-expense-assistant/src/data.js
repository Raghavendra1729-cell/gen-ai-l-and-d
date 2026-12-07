/**
 * Starter monthly expense records and budget (all amounts in INR).
 * Kept frozen so read-only tools never mutate baseline starter data.
 */
export const INITIAL_EXPENSES = Object.freeze([
  Object.freeze({ id: 1, category: "food", amount: 450 }),
  Object.freeze({ id: 2, category: "travel", amount: 1200 }),
  Object.freeze({ id: 3, category: "shopping", amount: 2500 }),
  Object.freeze({ id: 4, category: "food", amount: 800 }),
  Object.freeze({ id: 5, category: "entertainment", amount: 1500 }),
  Object.freeze({ id: 6, category: "travel", amount: 600 }),
  Object.freeze({ id: 7, category: "food", amount: 950 }),
  Object.freeze({ id: 8, category: "shopping", amount: 3000 }),
  Object.freeze({ id: 9, category: "utilities", amount: 1800 }),
  Object.freeze({ id: 10, category: "entertainment", amount: 700 }),
]);

export const MONTHLY_BUDGET = 20000;
export const CURRENCY = "INR";

/**
 * Creates a fresh mutable in-memory store cloned from starter data.
 * Changes made via the bonus add_expense tool persist only in memory and reset on restart.
 */
export function createExpenseStore(
  initialExpenses = INITIAL_EXPENSES,
  monthlyBudget = MONTHLY_BUDGET
) {
  return {
    currency: CURRENCY,
    monthlyBudget,
    expenses: initialExpenses.map((item) => ({ ...item })),
  };
}
