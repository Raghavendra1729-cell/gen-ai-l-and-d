// Runs the same two made-up chats on all three memory stages and prints what the model was sent.
//   npm run demo:01
import { loadEnv } from "@week3/shared/env";
import { createChatModel } from "@week3/shared/llm";
import { createApp } from "../src/app.js";
import { createMemory } from "../src/memory/index.js";

const steps = [
  ["chat-a", "My preferred language is JavaScript."],
  ["chat-b", "Which programming language do I prefer?"],
  ["chat-a", "Which programming language do I prefer?"],
];

const short = (text) => {
  const line = text.replace(/\s+/g, " ");
  return line.length > 90 ? `${line.slice(0, 90)}...` : line;
};

loadEnv();
const model = createChatModel();

for (const mode of ["stateless", "array", "map"]) {
  console.log(`\n=== ${mode} ===`);
  const generate = (messages) => {
    for (const { role, content } of messages) {
      console.log(`    sent ${role.padEnd(9)} ${role === "system" ? "(tutor prompt)" : short(content)}`);
    }
    return model(messages);
  };

  const app = createApp({ generate, memory: createMemory(mode) });
  const server = await new Promise((resolve) => {
    const listening = app.listen(0, "127.0.0.1", () => resolve(listening));
  });

  for (const [conversationId, prompt] of steps) {
    console.log(`\n  ${conversationId}: ${prompt}`);
    const response = await fetch(`http://127.0.0.1:${server.address().port}/api/tutor/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ conversationId, prompt }),
    });
    const body = await response.json();
    console.log(`  tutor: ${short(body.response ?? body.error)}`);
  }
  server.closeAllConnections();
  server.close();
}
