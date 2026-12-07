import path from "node:path";
import { fileURLToPath } from "node:url";
import { getPort, loadEnv } from "@week1/shared/env";
import { createApp } from "./app.js";
import { createInterviewEvaluatorService } from "./client.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
loadEnv(path.resolve(__dirname, ".."));

const service = createInterviewEvaluatorService();
const app = createApp({ evaluateAnswer: service.evaluateAnswer });
const PORT = getPort(3002);

app.listen(PORT, () => {
  console.log(
    `[02-interview-evaluator] Server listening on http://localhost:${PORT} (model: ${service.model})`
  );
});
