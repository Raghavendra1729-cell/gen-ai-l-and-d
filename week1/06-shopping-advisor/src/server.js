import path from "node:path";
import { fileURLToPath } from "node:url";
import { getPort, loadEnv } from "@week1/shared/env";
import { createShoppingAdvisorService } from "./agent.js";
import { createApp } from "./app.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
loadEnv(path.resolve(__dirname, ".."));

const service = createShoppingAdvisorService();
const app = createApp({ handleChat: service.handleChat });
const PORT = getPort(3006);

app.listen(PORT, () => {
  console.log(
    `[06-shopping-advisor] Server listening on http://localhost:${PORT} (model: ${service.model})`
  );
});
