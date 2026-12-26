import assert from "node:assert/strict";
import { test } from "node:test";
import { createApp } from "../01-memory-tutor/src/app.js";
import { createMemory } from "../01-memory-tutor/src/memory/index.js";
import { badIds, fakeModel, listen } from "./helpers.js";

async function setup(t, mode) {
  const model = fakeModel();
  const server = await listen(createApp({ generate: model.generate, memory: createMemory(mode) }));
  t.after(() => server.stop());
  const chat = (conversationId, prompt) =>
    server.request("POST", "/api/tutor/chat", { conversationId, prompt });
  return { model, chat, request: server.request };
}

test("stage 1, stateless: the second question goes alone", async (t) => {
  const { model, chat } = await setup(t, "stateless");
  await chat("a", "I like JavaScript");
  await chat("a", "Which one do I like?");
  assert.deepEqual(model.lastInput(), ["Which one do I like?"]);
});

test("stage 2, one array: chat B is sent what chat A said", async (t) => {
  const { model, chat } = await setup(t, "array");
  await chat("a", "I like JavaScript");
  await chat("b", "Which one do I like?");
  assert.ok(model.lastInput().includes("I like JavaScript"));
});

test("stage 3, Map: each chat is sent only its own history, in order", async (t) => {
  const { model, chat } = await setup(t, "map");
  model.reply = "noted A";
  await chat("a", "I like JavaScript");
  model.reply = "noted B";
  await chat("b", "I like Python");

  await chat("a", "Which one?");
  assert.deepEqual(model.lastInput(), ["I like JavaScript", "noted A", "Which one?"]);
  assert.deepEqual(model.calls.at(-1).map((message) => message.role), ["system", "user", "assistant", "user"]);
  await chat("b", "Which one?");
  assert.deepEqual(model.lastInput(), ["I like Python", "noted B", "Which one?"]);
});

test("clearing A gives 204, empties A and leaves B alone", async (t) => {
  const { model, chat, request } = await setup(t, "map");
  await chat("a", "first A");
  await chat("b", "first B");
  assert.equal((await request("DELETE", "/api/tutor/conversations/a")).status, 204);
  await chat("a", "again A");
  assert.deepEqual(model.lastInput(), ["again A"]);
  await chat("b", "again B");
  assert.equal(model.lastInput()[0], "first B");
});

test("a failed or empty model answer gives 502 and does not change the history", async (t) => {
  const { model, chat } = await setup(t, "map");
  await chat("a", "one");
  for (const reply of [new Error("down"), "", "  "]) {
    model.reply = reply;
    assert.equal((await chat("a", "lost question")).status, 502);
  }
  model.reply = "ok";
  await chat("a", "two");
  assert.deepEqual(model.lastInput(), ["one", "fake answer", "two"]);
});

test("a new process starts with no memory", async (t) => {
  const first = await setup(t, "map");
  await first.chat("a", "remember me");
  const second = await setup(t, "map");
  await second.chat("a", "hello");
  assert.deepEqual(second.model.lastInput(), ["hello"]);
});

test("bad IDs and prompts give 400 and never reach the model", async (t) => {
  const { model, chat, request } = await setup(t, "map");
  for (const id of badIds) assert.equal((await chat(id, "hi")).status, 400, String(id));
  for (const prompt of ["", "   ", undefined, 7, "x".repeat(8001)]) {
    assert.equal((await chat("a", prompt)).status, 400);
  }
  assert.equal((await request("DELETE", "/api/tutor/conversations/a%20b")).status, 400);
  assert.equal(model.calls.length, 0);
  assert.equal((await chat("x".repeat(100), "hi")).status, 200);
});

test("changing the returned history does not change what is stored", () => {
  const memory = createMemory("map");
  memory.saveTurn("a", "q", "r");
  memory.getHistory("a").push({ role: "user", content: "sneaky" });
  assert.equal(memory.getHistory("a").length, 2);
});
