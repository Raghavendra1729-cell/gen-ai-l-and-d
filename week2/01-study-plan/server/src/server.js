import { createGenerator } from "@week2/shared/llm";
import { startServer } from "@week2/shared/start";
import { createApp } from "./app.js";

await startServer({
  name: "Study plan",
  dbName: "week2_study_plan",
  port: 4101,
  createApp: () => createApp({ generate: createGenerator() }),
});
