import path from "node:path";
import { fileURLToPath } from "node:url";
import { getPort, loadEnv } from "@week1/shared/env";
import { createExpenseAssistantService } from "./agent.js";
import { createApp } from "./app.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
loadEnv(path.resolve(__dirname, ".."));

const service = createExpenseAssistantService();
const app = createApp({ handleChat: service.handleChat });
const PORT = getPort(3005);

app.listen(PORT, () => {
  console.log(
    `[05-expense-assistant] Server listening on http://localhost:${PORT} (model: ${service.model})`
  );
});
