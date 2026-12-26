import assert from "node:assert/strict";
import { after, before, beforeEach, test } from "node:test";
import { createApp } from "../01-study-plan/server/src/app.js";
import { StudyGoal } from "../01-study-plan/server/src/models/StudyGoal.js";
import { StudyPlan } from "../01-study-plan/server/src/models/StudyPlan.js";
import { countDays } from "../01-study-plan/server/src/services/schedule.js";
import { startTestApp, UNKNOWN_ID } from "./helpers.js";

let t;
before(async () => {
  t = await startTestApp(createApp);
});
after(() => t.stop());
beforeEach(() => t.reset("Day 1: Hooks"));

function dateIn(days) {
  return new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10);
}

const goalBody = (extra = {}) => ({
  subject: "React",
  topics: ["Hooks", "Routing", "Redux"],
  deadline: dateIn(4),
  hoursPerDay: 1.5,
  proficiency: "Beginner",
  ...extra,
});

async function addGoal(extra) {
  const { status, body } = await t.request("POST", "/api/goals", goalBody(extra));
  assert.equal(status, 201);
  return body;
}

const preview = (goalId) => t.request("POST", "/api/plans/preview", { goalId });
const confirm = (body) => t.request("POST", "/api/plans/confirm", body);

test("days are counted on the UTC calendar and include both ends", () => {
  const deadline = new Date("2026-12-31T00:00:00Z");
  assert.equal(countDays(deadline, new Date("2026-12-27T00:00:00Z")), 5);
  assert.equal(countDays(deadline, new Date("2026-12-27T23:59:59Z")), 5);
  assert.equal(countDays(deadline, new Date("2026-12-31T23:59:59Z")), 1);
  assert.equal(countDays(deadline, new Date("2027-01-01T00:00:00Z")), 0);
});

test("four days after today at 1.5 hours is 5 days and 7.5 hours", async () => {
  const goal = await addGoal();
  const { status, body } = await preview(goal._id);
  assert.equal(status, 200);
  assert.equal(body.days, 5);
  assert.equal(body.availableHours, 7.5);
  assert.equal(body.goalId, goal._id);
  assert.equal(body.goalVersion, goal.updatedAt);

  const prompt = t.model.calls[0].user;
  for (const part of ["Hooks, Routing, Redux", "Beginner", dateIn(4), "Number of days: 5", "available: 7.5"]) {
    assert.ok(prompt.includes(part), part);
  }
});

test("a deadline today is a one day plan", async () => {
  const { body } = await preview((await addGoal({ deadline: dateIn(0) }))._id);
  assert.equal(body.days, 1);
});

test("past deadlines and plans over 30 days are refused without calling the model", async () => {
  for (const days of [-1, 30]) {
    const { status } = await preview((await addGoal({ deadline: dateIn(days) }))._id);
    assert.equal(status, 400);
  }
  assert.equal(t.model.calls.length, 0);
  // 29 days from now is day 30, which is still fine
  assert.equal((await preview((await addGoal({ deadline: dateIn(29) }))._id)).body.days, 30);
});

test("hours and deadline sent by the client are ignored", async () => {
  const goal = await addGoal();
  const { body } = await t.request("POST", "/api/plans/preview", {
    goalId: goal._id,
    hoursPerDay: 20,
    deadline: dateIn(1),
  });
  assert.equal(body.availableHours, 7.5);
});

test("preview and regenerate do not save anything", async () => {
  const goal = await addGoal();
  await preview(goal._id);
  await preview(goal._id);
  assert.equal(await StudyPlan.countDocuments(), 0);
});

test("confirm saves one AI plan with the approved text and does not call the model", async () => {
  const goal = await addGoal();
  const { body: draft } = await preview(goal._id);
  const { status, body } = await confirm({ ...draft, generatedPlan: "Day 1: Hooks, edited by me" });
  assert.equal(status, 201);
  assert.equal(body.source, "ai");
  assert.equal(body.goalId, goal._id);
  assert.equal(body.generatedPlan, "Day 1: Hooks, edited by me");
  assert.equal(await StudyPlan.countDocuments(), 1);
  assert.equal(t.model.calls.length, 1);
});

test("the same preview confirmed twice at once is saved only once", async () => {
  const { body: draft } = await preview((await addGoal())._id);
  const results = await Promise.all([confirm(draft), confirm(draft)]);
  assert.deepEqual(results.map((result) => result.status).sort(), [201, 409]);
  assert.equal(await StudyPlan.countDocuments(), 1);
});

test("a goal edited after the preview gives 409", async () => {
  const goal = await addGoal();
  const { body: draft } = await preview(goal._id);
  await t.request("PUT", `/api/goals/${goal._id}`, goalBody({ hoursPerDay: 3 }));
  assert.equal((await confirm(draft)).status, 409);
  assert.equal(await StudyPlan.countDocuments(), 0);
});

test("confirm checks the deadline again", async () => {
  const goal = await addGoal();
  const { body: draft } = await preview(goal._id);
  await StudyGoal.updateOne({ _id: goal._id }, { deadline: new Date(dateIn(-1)) }, { timestamps: false });
  assert.equal((await confirm(draft)).status, 400);
});

test("a preview made for another number of days gives 409", async () => {
  const { body: draft } = await preview((await addGoal())._id);
  assert.equal((await confirm({ ...draft, days: draft.days + 1 })).status, 409);
  assert.equal(await StudyPlan.countDocuments(), 0);
  assert.equal((await confirm(draft)).status, 201);
});

test("bad and unknown goal IDs give 400 and 404", async () => {
  assert.equal((await preview("abc")).status, 400);
  assert.equal((await preview("twelve chars")).status, 400);
  assert.equal((await preview({ $ne: null })).status, 400);
  assert.equal((await preview(UNKNOWN_ID)).status, 404);
  assert.equal(t.model.calls.length, 0);
});

test("blank and too long plan text give 400, exactly 50,000 characters is fine", async () => {
  const { body: draft } = await preview((await addGoal())._id);
  assert.equal((await confirm({ ...draft, generatedPlan: "   " })).status, 400);
  assert.equal((await confirm({ ...draft, generatedPlan: "x".repeat(50_001) })).status, 400);
  assert.equal((await confirm({ ...draft, goalVersion: "yesterday" })).status, 400);
  // 3 bytes per character, so this also checks the request size limit
  assert.equal((await confirm({ ...draft, generatedPlan: "अ".repeat(50_000) })).status, 201);
});

test("empty model answers and provider errors give 502 and save nothing", async () => {
  const goal = await addGoal();
  for (const reply of ["", "  \n", new Error("quota for key abc")]) {
    t.model.reply = reply;
    const { status, body } = await preview(goal._id);
    assert.equal(status, 502);
    assert.ok(!body.error.includes("abc"));
  }
  assert.equal(await StudyPlan.countDocuments(), 0);
});

test("goals are validated", async () => {
  for (const extra of [
    { subject: " " },
    { topics: [] },
    { topics: [" "] },
    { deadline: "2026-02-31" },
    { hoursPerDay: 0 },
    { hoursPerDay: "2" },
    { proficiency: "Expert" },
  ]) {
    const { status } = await t.request("POST", "/api/goals", goalBody(extra));
    assert.equal(status, 400, JSON.stringify(extra));
  }
});
