/**
 * Deterministic JavaScript financial calculations for Assignment 05.
 * All arithmetic happens in JavaScript — never delegated to LLM estimation.
 */

const MAX_EXPENSE_RECORDS = 500;
const MAX_SINGLE_AMOUNT = 1_000_000_000;

function roundINR(value) {
  return Math.round(value * 100) / 100;
}

export function getTotalExpenses(store) {
  const totalExpenses = roundINR(
    store.expenses.reduce((sum, item) => sum + item.amount, 0)
  );
  return {
    currency: store.currency,
    totalExpenses,
    transactionCount: store.expenses.length,
  };
}

export function getCategoryExpenses(store, category) {
  const normalized = typeof category === "string" ? category.trim().toLowerCase() : "";
  const recordedCategories = [
    ...new Set(store.expenses.map((e) => e.category.toLowerCase())),
  ].sort();

  if (!normalized) {
    return {
      found: false,
      currency: store.currency,
      category: "",
      total: 0,
      transactionCount: 0,
      recordedCategories,
      message: "Category must be a non-empty string.",
    };
  }

  const matches = store.expenses.filter(
    (item) => item.category.toLowerCase() === normalized
  );

  if (matches.length === 0) {
    return {
      found: false,
      currency: store.currency,
      category: normalized,
      total: 0,
      transactionCount: 0,
      recordedCategories,
      message: `No recorded expenses found for category "${normalized}".`,
    };
  }

  const total = roundINR(matches.reduce((sum, item) => sum + item.amount, 0));
  return {
    found: true,
    currency: store.currency,
    category: normalized,
    total,
    transactionCount: matches.length,
    transactions: matches.map((m) => ({ id: m.id, amount: m.amount })),
  };
}

export function getExpenseBreakdown(store) {
  // Use Map instead of plain {} so prototype keys like "toString" or "__proto__" are completely safe.
  const totalsByCategory = new Map();
  let rawTotal = 0;

  for (const item of store.expenses) {
    const key = item.category.toLowerCase();
    totalsByCategory.set(key, roundINR((totalsByCategory.get(key) ?? 0) + item.amount));
    rawTotal += item.amount;
  }

  const totalExpenses = roundINR(rawTotal);

  const breakdown = [...totalsByCategory.entries()]
    .map(([category, amount]) => ({
      category,
      amount,
      percentage:
        totalExpenses > 0 ? Number(((amount / totalExpenses) * 100).toFixed(2)) : 0,
    }))
    .sort((a, b) => b.amount - a.amount || a.category.localeCompare(b.category));

  const highestAmount = breakdown.length > 0 ? breakdown[0].amount : 0;
  const highestCategories = breakdown
    .filter((entry) => entry.amount === highestAmount)
    .map((entry) => entry.category);

  return {
    currency: store.currency,
    totalExpenses,
    highestCategory: highestCategories[0] ?? null,
    highestCategories,
    breakdown,
  };
}

export function getBudgetStatus(store, proposedAmount) {
  const totalSpent = roundINR(
    store.expenses.reduce((sum, item) => sum + item.amount, 0)
  );
  const rawRemaining = roundINR(store.monthlyBudget - totalSpent);
  const remainingBudget = Math.max(0, rawRemaining);
  const overBudgetBy = Math.max(0, roundINR(-rawRemaining));

  const status = {
    currency: store.currency,
    monthlyBudget: store.monthlyBudget,
    totalSpent,
    remainingBudget,
    overBudgetBy,
    isOverBudget: rawRemaining < 0,
  };

  if (proposedAmount !== undefined) {
    if (
      typeof proposedAmount !== "number" ||
      !Number.isFinite(proposedAmount) ||
      proposedAmount <= 0 ||
      proposedAmount > MAX_SINGLE_AMOUNT
    ) {
      return {
        ...status,
        proposedCheckError: `proposedAmount must be a positive finite number up to ${MAX_SINGLE_AMOUNT}.`,
      };
    }

    const projectedTotal = roundINR(totalSpent + proposedAmount);
    const projectedBalance = roundINR(store.monthlyBudget - projectedTotal);

    status.proposedCheck = {
      proposedAmount,
      projectedTotal,
      canAfford: projectedBalance >= 0,
      remainingAfterPurchase: Math.max(0, projectedBalance),
      exceedsBudgetBy: Math.max(0, roundINR(-projectedBalance)),
    };
  }

  return status;
}

/**
 * Bonus: Adds a new expense to the in-memory store.
 * Enforces explicit application-level authorization (`authorized === true`),
 * explicit user confirmation (`userConfirmed === true`), positive finite bounds,
 * and an in-memory record cap.
 */
export function addExpense(
  store,
  { category, amount, authorized = false, userConfirmed = true }
) {
  if (authorized !== true) {
    return {
      added: false,
      error:
        "Unauthorized mutation blocked by application policy. Explicit caller authorization (allowExpenseMutation: true) is required before adding an expense.",
    };
  }

  if (userConfirmed !== true) {
    return {
      added: false,
      error:
        "Explicit user confirmation (userConfirmed: true) is required before recording a new expense.",
    };
  }

  if (store.expenses.length >= MAX_EXPENSE_RECORDS) {
    return {
      added: false,
      error: `In-memory expense limit (${MAX_EXPENSE_RECORDS} records) reached.`,
    };
  }

  const normalizedCategory =
    typeof category === "string" ? category.trim().toLowerCase() : "";
  if (!normalizedCategory) {
    return {
      added: false,
      error: "Category must be a non-empty string.",
    };
  }

  if (
    typeof amount !== "number" ||
    !Number.isFinite(amount) ||
    amount <= 0 ||
    amount > MAX_SINGLE_AMOUNT
  ) {
    return {
      added: false,
      error: `Amount must be a positive finite number up to ${MAX_SINGLE_AMOUNT}.`,
    };
  }

  const nextId =
    store.expenses.reduce((maxId, item) => Math.max(maxId, item.id), 0) + 1;
  const record = { id: nextId, category: normalizedCategory, amount: roundINR(amount) };
  store.expenses.push(record);

  const updatedBudget = getBudgetStatus(store);
  return {
    added: true,
    record,
    updatedBudget,
    note: "Added to in-memory data only; changes will reset when the server restarts.",
  };
}
