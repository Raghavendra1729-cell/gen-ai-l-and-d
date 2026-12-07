import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createApp } from "../05-expense-assistant/src/app.js";
import { createExpenseStore, INITIAL_EXPENSES } from "../05-expense-assistant/src/data.js";
import {
  addExpense,
  getBudgetStatus,
  getCategoryExpenses,
  getExpenseBreakdown,
  getTotalExpenses,
} from "../05-expense-assistant/src/service.js";
import { createExpenseTools } from "../05-expense-assistant/src/tools.js";
import { postJson, withTestServer } from "./helpers.js";

describe("Assignment 05 — AI Smart Expense Assistant", () => {
  it("matches every exact reference value from the assignment specification", () => {
    const store = createExpenseStore();

    assert.equal(getTotalExpenses(store).totalExpenses, 13500);
    assert.equal(getCategoryExpenses(store, "food").total, 2200);
    assert.equal(getCategoryExpenses(store, "travel").total, 1800);
    assert.equal(getCategoryExpenses(store, "shopping").total, 5500);
    assert.equal(getCategoryExpenses(store, "entertainment").total, 2200);
    assert.equal(getCategoryExpenses(store, "utilities").total, 1800);

    const breakdown = getExpenseBreakdown(store);
    assert.equal(breakdown.totalExpenses, 13500);
    assert.equal(breakdown.highestCategory, "shopping");
    assert.equal(breakdown.breakdown[0].amount, 5500);

    const budget = getBudgetStatus(store);
    assert.equal(budget.monthlyBudget, 20000);
    assert.equal(budget.totalSpent, 13500);
    assert.equal(budget.remainingBudget, 6500);
    assert.equal(budget.isOverBudget, false);

    // Proposed INR 8,000 purchase exceeds budget by INR 1,500
    const proposed = getBudgetStatus(store, 8000);
    assert.equal(proposed.proposedCheck.canAfford, false);
    assert.equal(proposed.proposedCheck.exceedsBudgetBy, 1500);

    // Unknown category ("rent")
    const rent = getCategoryExpenses(store, "rent");
    assert.equal(rent.found, false);
    assert.equal(rent.total, 0);

    // Starter array never mutated by read-only calls
    assert.equal(INITIAL_EXPENSES.length, 10);
  });

  it("handles empty store, over-budget, decimals, and prototype-key categories safely", () => {
    const emptyStore = createExpenseStore([], 20000);
    assert.equal(getTotalExpenses(emptyStore).totalExpenses, 0);
    assert.equal(getExpenseBreakdown(emptyStore).highestCategory, null);
    assert.equal(getBudgetStatus(emptyStore).remainingBudget, 20000);

    const overStore = createExpenseStore([{ id: 1, category: "rent", amount: 25000 }], 20000);
    const overBudget = getBudgetStatus(overStore);
    assert.equal(overBudget.isOverBudget, true);
    assert.equal(overBudget.remainingBudget, 0);
    assert.equal(overBudget.overBudgetBy, 5000);

    // Prototype keys ("toString", "__proto__") and decimals must not corrupt totals
    const protoStore = createExpenseStore([], 5000);
    assert.equal(
      addExpense(protoStore, { category: "toString", amount: 100.1, authorized: true }).added,
      true
    );
    assert.equal(
      addExpense(protoStore, { category: "__proto__", amount: 200.2, authorized: true }).added,
      true
    );
    const breakdown = getExpenseBreakdown(protoStore);
    assert.equal(breakdown.totalExpenses, 300.3);
    assert.equal(breakdown.breakdown.length, 2);
    assert.equal(
      breakdown.breakdown.find((b) => b.category === "tostring").amount,
      100.1
    );
    assert.equal(
      breakdown.breakdown.find((b) => b.category === "__proto__").amount,
      200.2
    );
  });

  it("enforces separate caller authorization and user confirmation in bonus add_expense", async () => {
    const store = createExpenseStore();
    let authorizedFlag = false;
    const tools = createExpenseTools(store, {
      isMutationAuthorized: () => authorizedFlag,
      logger: () => {},
    });

    // Blocked when application authorization is false even if userConfirmed: true
    const blockedAuth = JSON.parse(
      await tools.addExpenseTool.invoke({
        category: "books",
        amount: 500,
        userConfirmed: true,
      })
    );
    assert.equal(blockedAuth.added, false);
    assert.ok(blockedAuth.error.includes("allowExpenseMutation"));
    assert.equal(store.expenses.length, 10);

    // Distinct error when authorizedFlag is true but userConfirmed is false
    authorizedFlag = true;
    const blockedConfirm = JSON.parse(
      await tools.addExpenseTool.invoke({
        category: "books",
        amount: 500,
        userConfirmed: false,
      })
    );
    assert.equal(blockedConfirm.added, false);
    assert.ok(blockedConfirm.error.includes("userConfirmed"));

    // Rejects non-positive amount via Zod schema
    await assert.rejects(async () => {
      await tools.addExpenseTool.invoke({
        category: "books",
        amount: -50,
        userConfirmed: true,
      });
    });

    // Succeeds when authorized + confirmed, updates totals, and explains reset on restart
    const added = JSON.parse(
      await tools.addExpenseTool.invoke({
        category: "books",
        amount: 500,
        userConfirmed: true,
      })
    );
    assert.equal(added.added, true);
    assert.equal(added.updatedBudget.totalSpent, 14000);
    assert.equal(added.updatedBudget.remainingBudget, 6000);
    assert.ok(added.note.toLowerCase().includes("reset"));
  });

  it("invokes all 4 required LangChain tools cleanly and handles HTTP 200, 400, and 502", async () => {
    const store = createExpenseStore();
    const tools = createExpenseTools(store, { logger: () => {} });

    assert.equal(JSON.parse(await tools.getTotalExpensesTool.invoke({})).totalExpenses, 13500);
    assert.equal(
      JSON.parse(await tools.getCategoryExpensesTool.invoke({ category: "FOOD" })).total,
      2200
    );
    assert.equal(
      JSON.parse(await tools.getExpenseBreakdownTool.invoke({})).highestCategory,
      "shopping"
    );
    assert.equal(
      JSON.parse(await tools.getBudgetStatusTool.invoke({ proposedAmount: 8000 })).proposedCheck
        .exceedsBudgetBy,
      1500
    );

    let capturedPayload = null;
    const app = createApp({
      handleChat: async (payload) => {
        capturedPayload = payload;
        if (payload.prompt === "FAIL") throw new Error("Simulated upstream failure");
        return "You have spent INR 13,500 with INR 6,500 remaining.";
      },
    });

    await withTestServer(app, async (baseUrl) => {
      const ok = await postJson(baseUrl, "/expenses/chat", {
        prompt: "How much budget remains?",
      });
      assert.equal(ok.status, 200);
      assert.equal(capturedPayload.allowExpenseMutation, false);

      const bad = await postJson(baseUrl, "/expenses/chat", { prompt: "" });
      assert.equal(bad.status, 400);

      const badFlag = await postJson(baseUrl, "/expenses/chat", {
        prompt: "Add 500 for food",
        allowExpenseMutation: "yes",
      });
      assert.equal(badFlag.status, 400);

      const badJsonRes = await fetch(`${baseUrl}/expenses/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{bad",
      });
      assert.equal(badJsonRes.status, 400);

      const upstreamErr = await postJson(baseUrl, "/expenses/chat", { prompt: "FAIL" });
      assert.equal(upstreamErr.status, 502);
    });
  });
});
