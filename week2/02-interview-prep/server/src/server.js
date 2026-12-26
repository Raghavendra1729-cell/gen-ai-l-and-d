import { createGenerator } from "@week2/shared/llm";
import { startServer } from "@week2/shared/start";
import { createApp } from "./app.js";

await startServer({
  name: "Interview prep",
  dbName: "week2_interview_prep",
  port: 4102,
  createApp: () => createApp({ generate: createGenerator() }),
});
