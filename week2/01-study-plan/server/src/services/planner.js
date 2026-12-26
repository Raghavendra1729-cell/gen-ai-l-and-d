import { askModel } from "@week2/shared/llm";
import { buildPlannerPrompt, PLANNER_SYSTEM_PROMPT } from "../prompts/plannerPrompt.js";

export function generateStudyPlan(generate, goal, schedule) {
  return askModel(generate, {
    system: PLANNER_SYSTEM_PROMPT,
    user: buildPlannerPrompt(goal, schedule),
  });
}
