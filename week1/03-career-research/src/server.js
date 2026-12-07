import path from "node:path";
import { fileURLToPath } from "node:url";
import { getPort, loadEnv } from "@week1/shared/env";
import { createCareerResearchService } from "./agent.js";
import { createApp } from "./app.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
loadEnv(path.resolve(__dirname, ".."));

const service = createCareerResearchService();
const app = createApp({ analyzeCareer: service.analyzeCareer });
const PORT = getPort(3003);

app.listen(PORT, () => {
  console.log(
    `[03-career-research] Server listening on http://localhost:${PORT} (model: ${service.model})`
  );
});
