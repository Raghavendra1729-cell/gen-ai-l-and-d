import { loadEnv } from "@week3/shared/env";
import { createChatModel } from "@week3/shared/llm";
import { createApp } from "./app.js";
import { createMemory } from "./memory/index.js";

const PORT = 4201;

loadEnv();
const mode = process.env.MEMORY_MODE?.trim() || "map";

try {
  const app = createApp({ generate: createChatModel(), memory: createMemory(mode) });
  // no login in this app, so it only listens on this computer
  app.listen(PORT, "127.0.0.1", () => {
    console.log(`Tutor API on http://localhost:${PORT} (memory: ${mode})`);
  });
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
