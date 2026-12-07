import path from "node:path";
import { fileURLToPath } from "node:url";
import { getPort, loadEnv } from "@week1/shared/env";
import { createHelpdeskService } from "./agent.js";
import { createApp } from "./app.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
loadEnv(path.resolve(__dirname, ".."));

const service = createHelpdeskService();
const app = createApp({ answerQuestion: service.answerQuestion });
const PORT = getPort(3004);

app.listen(PORT, () => {
  console.log(
    `[04-university-helpdesk] Server listening on http://localhost:${PORT} (model: ${service.model})`
  );
});
