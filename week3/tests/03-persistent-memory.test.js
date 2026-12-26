import assert from "node:assert/strict";
import { after, before, beforeEach, test } from "node:test";
import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import { createApp } from "../03-persistent-memory/server/src/app.js";
import { Conversation } from "../03-persistent-memory/server/src/models/Conversation.js";
import { Message } from "../03-persistent-memory/server/src/models/Message.js";
import { badIds, fakeModel, listen } from "./helpers.js";

let mongo;
let server;
let model;

before(async () => {
  mongo = await MongoMemoryServer.create();
  mongoose.set("bufferCommands", false);
  await mongoose.connect(mongo.getUri());
  await Promise.all([Conversation.init(), Message.init()]);
});
beforeEach(async () => {
  server?.stop();
  await Promise.all([Conversation.deleteMany(), Message.deleteMany()]);
  model = fakeModel();
  server = await listen(createApp({ generate: model.generate }));
});
after(async () => {
  server.stop();
  await mongoose.disconnect();
  await mongo.stop();
});

const chat = (conversationId, prompt) =>
  server.request("POST", "/api/ai/chat", { conversationId, prompt });

test("first turn: one conversation and two messages. Second turn: same conversation, four messages", async () => {
  const { status, body } = await chat("a", "What is a promise?");
  assert.equal(status, 200);
  assert.deepEqual(body, { conversationId: "a", response: "fake answer" });
  assert.equal(await Conversation.countDocuments(), 1);
  assert.equal(await Message.countDocuments(), 2);

  await chat("a", "Show an example");
  assert.equal(await Conversation.countDocuments(), 1);
  assert.equal(await Message.countDocuments(), 4);
  assert.equal((await Conversation.findById("a")).title, "What is a promise?");
  assert.deepEqual(model.lastInput(), ["What is a promise?", "fake answer", "Show an example"]);
});

test("only role and content are sent to the model", async () => {
  await chat("a", "one");
  await chat("a", "two");
  assert.deepEqual(Object.keys(model.calls.at(-1)[1]).sort(), ["content", "role"]);
});

test("a new server process still has the history", async () => {
  await chat("a", "I like JavaScript");
  server.stop();
  model = fakeModel();
  server = await listen(createApp({ generate: model.generate }));
  await chat("a", "Which one?");
  assert.equal(model.lastInput()[0], "I like JavaScript");
});

test("another ID is sent nothing from the first one", async () => {
  await chat("a", "secret of A");
  await chat("b", "hello");
  assert.deepEqual(model.lastInput(), ["hello"]);
});

test("messages with the same time are ordered by _id", async () => {
  const createdAt = new Date();
  await Conversation.create({ _id: "a", title: "t" });
  const ids = [1, 2, 3].map((n) => new mongoose.Types.ObjectId(String(n).padStart(24, "0")));
  await Message.collection.insertMany([
    { _id: ids[2], conversationId: "a", role: "user", content: "third", createdAt },
    { _id: ids[0], conversationId: "a", role: "user", content: "first", createdAt },
    { _id: ids[1], conversationId: "a", role: "assistant", content: "second", createdAt },
  ]);
  const { body } = await server.request("GET", "/api/conversations/a/messages");
  assert.deepEqual(body.messages.map((message) => message.content), ["first", "second", "third"]);
});

test("the list is sorted by latest activity and has a short title", async () => {
  await chat("old", "x".repeat(150));
  await new Promise((resolve) => setTimeout(resolve, 5));
  await chat("new", "Second chat");
  let { body } = await server.request("GET", "/api/conversations");
  assert.deepEqual(body.map((item) => item.id), ["new", "old"]);
  assert.equal(body[1].title.length, 100);
  assert.deepEqual(Object.keys(body[0]).sort(), ["id", "title", "updatedAt"]);

  await new Promise((resolve) => setTimeout(resolve, 5));
  await chat("old", "back again");
  ({ body } = await server.request("GET", "/api/conversations"));
  assert.equal(body[0].id, "old");
  assert.equal(model.calls.length, 3); // reading the list never called the model
});

test("unknown conversation gives 404, bad input gives 400", async () => {
  assert.equal((await server.request("GET", "/api/conversations/nope/messages")).status, 404);
  assert.equal((await server.request("GET", "/api/conversations/a%20b/messages")).status, 400);
  for (const id of badIds) assert.equal((await chat(id, "hi")).status, 400);
  assert.equal((await chat("a", " ")).status, 400);
  assert.equal(model.calls.length, 0);
});

test("a failed or empty model answer writes nothing", async () => {
  for (const reply of [new Error("down"), " "]) {
    model.reply = reply;
    assert.equal((await chat("a", "hi")).status, 502);
  }
  assert.equal(await Conversation.countDocuments(), 0);
  assert.equal(await Message.countDocuments(), 0);
});

test("the compound index exists", async () => {
  const indexes = await Message.collection.indexes();
  assert.ok(indexes.some((index) => JSON.stringify(index.key) === '{"conversationId":1,"createdAt":1,"_id":1}'));
});

test("a failed write after the answer gives 500, not a success", async (t) => {
  t.mock.method(Message, "insertMany", async () => {
    throw new Error("disk full");
  });
  assert.equal((await chat("a", "hi")).status, 500);
});

test("a turn that is saved only by half is removed again", async () => {
  await chat("a", "first");
  // MongoDB itself refuses the second document of the turn, the first one is already written
  await mongoose.connection.db.command({
    collMod: "messages",
    validator: { content: { $ne: "refused answer" } },
  });
  model.reply = "refused answer";
  assert.equal((await chat("a", "second")).status, 500);
  await mongoose.connection.db.command({ collMod: "messages", validator: {} });

  const { body } = await server.request("GET", "/api/conversations/a/messages");
  assert.deepEqual(body.messages.map((message) => message.content), ["first", "fake answer"]);
});

test("a broken URL gives 400", async () => {
  assert.equal((await server.request("GET", "/api/conversations/%E0%A4%A/messages")).status, 400);
});

// keep this one last, it takes the database away
test("a database that is down gives 500 and the model is not called", async () => {
  await mongoose.disconnect();
  assert.equal((await chat("a", "hi")).status, 500);
  assert.equal((await server.request("GET", "/api/conversations")).status, 500);
  assert.equal(model.calls.length, 0);
});
