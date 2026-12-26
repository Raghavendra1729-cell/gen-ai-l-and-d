import { createGenerator } from "@week2/shared/llm";
import { startServer } from "@week2/shared/start";
import { createApp } from "./app.js";

await startServer({
  name: "Project reviewer",
  dbName: "week2_project_reviewer",
  port: 4103,
  // low temperature: feedback should stick to the evidence
  createApp: () => createApp({ generate: createGenerator({ temperature: 0.2 }) }),
});
