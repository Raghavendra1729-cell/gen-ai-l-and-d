import { HttpError } from "@week2/shared/http";

const DAY_MS = 24 * 60 * 60 * 1000;
export const MAX_PLAN_DAYS = 30;

function utcDayNumber(date) {
  return Math.floor(date.getTime() / DAY_MS);
}

// Today and the deadline both count, so a deadline today is a 1 day plan.
export function countDays(deadline, now = new Date()) {
  return utcDayNumber(deadline) - utcDayNumber(now) + 1;
}

// The rules live here and not in the prompt, because the model can ignore a prompt.
export function getSchedule(goal, now = new Date()) {
  const days = countDays(goal.deadline, now);
  if (days < 1) {
    throw new HttpError(400, "The deadline of this goal has already passed.");
  }
  if (days > MAX_PLAN_DAYS) {
    throw new HttpError(400, `AI plans can cover at most ${MAX_PLAN_DAYS} days.`);
  }
  return { days, availableHours: Math.round(days * goal.hoursPerDay * 100) / 100 };
}
