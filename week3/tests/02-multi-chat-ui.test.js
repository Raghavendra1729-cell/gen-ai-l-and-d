import assert from "node:assert/strict";
import { test } from "node:test";
import { chatReducer, createState } from "../02-multi-chat-ui/src/chats.js";

const run = (state, ...actions) => actions.reduce(chatReducer, state);

test("a new chat gets its own ID, an empty transcript and becomes active", () => {
  const state = run(
    createState("a"),
    { type: "send", id: "a", text: "What is a closure?" },
    { type: "reply", id: "a", text: "A function with memory." },
    { type: "new", id: "b" }
  );
  assert.equal(state.activeId, "b");
  assert.deepEqual(state.byId.b.messages, []);
  assert.equal(state.byId.a.title, "What is a closure?");
  assert.equal(run(state, { type: "select", id: "a" }).byId.a.messages.length, 2);
});

test("a late reply goes to the chat that asked, not the open one", () => {
  const state = run(
    createState("a"),
    { type: "send", id: "a", text: "Slow question" },
    { type: "new", id: "b" },
    { type: "reply", id: "a", text: "Slow answer" }
  );
  assert.equal(state.activeId, "b");
  assert.equal(state.byId.b.messages.length, 0);
  assert.equal(state.byId.a.messages.at(-1).content, "Slow answer");
  assert.equal(state.byId.a.pending, false);
});

test("a failed request leaves no fake answer and gives the question back", () => {
  const state = run(
    createState("a"),
    { type: "send", id: "a", text: "Will fail" },
    { type: "fail", id: "a", message: "The AI service failed." }
  );
  const chat = state.byId.a;
  assert.deepEqual(chat.messages, []);
  assert.equal(chat.draft, "Will fail");
  assert.equal(chat.error, "The AI service failed.");
  assert.equal(chat.title, "New chat");
});

test("a failure does not overwrite something typed while waiting", () => {
  const state = run(
    createState("a"),
    { type: "send", id: "a", text: "First" },
    { type: "type", id: "a", text: "Next one" },
    { type: "fail", id: "a", message: "x" }
  );
  assert.equal(state.byId.a.draft, "Next one");
});

test("each chat keeps its own draft", () => {
  const state = run(createState("a"), { type: "type", id: "a", text: "half" }, { type: "new", id: "b" });
  assert.equal(state.byId.a.draft, "half");
  assert.equal(state.byId.b.draft, "");
});

test("deleting moves to another chat, and the last one is replaced by a new one", () => {
  let state = run(createState("a"), { type: "new", id: "b" }, { type: "delete", id: "b", replacementId: "c" });
  assert.equal(state.activeId, "a");
  state = run(state, { type: "delete", id: "a", replacementId: "c" });
  assert.deepEqual(state.order, ["c"]);
  // a reply for a deleted chat is dropped
  assert.equal(run(state, { type: "reply", id: "a", text: "late" }), state);
});
