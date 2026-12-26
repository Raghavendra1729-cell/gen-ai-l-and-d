import { attachErrorHandlers, createBaseApp } from "@week2/shared/http";
import { createGoal, deleteGoal, listGoals, updateGoal } from "./controllers/goals.js";
import { confirmPlan, deletePlan, listPlans, previewPlan } from "./controllers/plans.js";

// generate is passed in, so the tests can use a fake model
export function createApp({ generate }) {
  const app = createBaseApp();

  app.get("/api/goals", listGoals);
  app.post("/api/goals", createGoal);
  app.put("/api/goals/:id", updateGoal);
  app.delete("/api/goals/:id", deleteGoal);

  app.get("/api/plans", listPlans);
  app.post("/api/plans/preview", previewPlan(generate));
  app.post("/api/plans/confirm", confirmPlan);
  app.delete("/api/plans/:id", deletePlan);

  attachErrorHandlers(app);
  return app;
}
