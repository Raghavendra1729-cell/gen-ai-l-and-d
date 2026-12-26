// Real requests to the tutor (01) and the MongoDB chat (03) with the real Gemini model.
// Needs a filled .env and free ports 4201 and 4203. Usage: npm run test:live -- 03
// Assignment 02 is a browser app, it uses the tutor API of 01.
import mongoose from "mongoose";
import { loadEnv } from "@week3/shared/env";
import { createLog, startServer } from "./live.mjs";

loadEnv();
const only = process.argv.slice(2);

async function tutor() {
  const log = createLog("01-memory-tutor", 4201);
  const start = (env) => startServer("01-memory-tutor/src/server.js", 4201, env);
  const chat = (label, conversationId, prompt, expected = 200) =>
    log.step(label, "POST", "/api/tutor/chat", { conversationId, prompt }, expected);

  let server = await start();
  try {
    await chat("Chat A says JavaScript", "chat-a", "My preferred language is JavaScript. Explain closures with a small example.");
    await chat("Chat B says Python", "chat-b", "My preferred language is Python. Just say hello.");
    await chat("Chat A is asked", "chat-a", "Which language do I prefer?");
    await chat("Chat B is asked", "chat-b", "Which language do I prefer?");
    await chat("Chat A follow-up", "chat-a", "Explain the previous example again, but simpler.");
    await log.step("Clear chat A", "DELETE", "/api/tutor/conversations/chat-a", undefined, 204);
    await chat("Chat A after clearing", "chat-a", "Which language do I prefer?");
    await chat("Chat B is not affected", "chat-b", "Which language do I prefer?");
    await chat("Bad ID", "chat a!", "hi", 400);
    await chat("Empty prompt", "chat-a", "   ", 400);
    await server.stop();
    server = await start();
    log.note("The server was stopped and started again here.");
    await chat("Chat B after a restart", "chat-b", "Which language do I prefer?");
    await server.stop();
    server = await start({ GEMINI_API_KEY: "wrong-key" });
    log.note("The server was started again with a wrong Gemini key here, so the next call really fails.");
    await chat("When Gemini fails", "chat-b", "What is a closure?", 502);
  } finally {
    await server.stop();
  }
  return log.save();
}

async function persistent() {
  const log = createLog("03-persistent-memory", 4203);
  const start = (env) => startServer("03-persistent-memory/server/src/server.js", 4203, env);
  const connection = await mongoose.createConnection(process.env.MONGO_URI, { dbName: "week3_chat" }).asPromise();
  const run = Date.now();
  const [a, b] = [`demo-a-${run}`, `demo-b-${run}`];
  const chat = (label, conversationId, prompt, expected = 200) =>
    log.step(label, "POST", "/api/ai/chat", { conversationId, prompt }, expected);
  const counts = async () => {
    const conversations = await connection.collection("conversations").countDocuments({ _id: a });
    const messages = await connection.collection("messages").countDocuments({ conversationId: a });
    log.note(`In MongoDB for ${a}: ${conversations} conversation, ${messages} messages.`);
  };

  let server = await start();
  try {
    await chat("First turn", a, "I am preparing for a DBMS exam. Explain a primary key in two lines.");
    await counts();
    await chat("Second turn", a, "Give one example of it.");
    await counts();
    await server.stop();
    server = await start();
    log.note("The server was stopped and started again here.");
    await chat("Same ID after the restart", a, "Which exam am I preparing for?");
    await chat("Another ID", b, "Which exam am I preparing for?");
    const list = await log.step("List conversations", "GET", "/api/conversations", undefined, 200);
    log.note(`The first one in the list is ${list[0].id}, the chat used last.`);
    await log.step("Messages of the first chat", "GET", `/api/conversations/${a}/messages`, undefined, 200);
    await log.step("Unknown conversation", "GET", "/api/conversations/not-here/messages", undefined, 404);
    await log.step("Bad ID", "POST", "/api/ai/chat", { conversationId: "a b", prompt: "hi" }, 400);

    await server.stop();
    server = await start({ GEMINI_API_KEY: "wrong-key" });
    log.note("The server was started again with a wrong Gemini key here, so the next call really fails.");
    await counts();
    await chat("When Gemini fails", a, "What is a foreign key?", 502);
    await counts();

    const rows = await connection.collection("messages").find({ conversationId: a }).sort({ createdAt: 1, _id: 1 }).limit(2).toArray();
    log.note(["Two of the saved documents:", "", "```json", JSON.stringify([await connection.collection("conversations").findOne({ _id: a }), ...rows], null, 2), "```"].join("\n"));
  } finally {
    await server.stop();
    await connection.close();
  }
  return log.save();
}

const suites = { "01": tutor, "03": persistent };
const chosen = Object.keys(suites).filter((id) => only.length === 0 || only.includes(id));
const results = await Promise.all(chosen.map((id) => suites[id]()));

const failed = results.reduce((sum, value) => sum + value, 0);
console.log(failed ? `${failed} steps failed` : "All live steps passed");
process.exitCode = failed ? 1 : 0;
