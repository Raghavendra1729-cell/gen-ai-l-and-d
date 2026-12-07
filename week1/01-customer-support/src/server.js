import path from "node:path";
import { fileURLToPath } from "node:url";
import { getPort, loadEnv } from "@week1/shared/env";
import { createApp } from "./app.js";
import { createSupportService } from "./client.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
loadEnv(path.resolve(__dirname, ".."));

const service = createSupportService();
const app = createApp({ generateReply: service.generateReply });
const PORT = getPort(3001);

app.listen(PORT, () => {
  console.log(
    `[01-customer-support] Server listening on http://localhost:${PORT} (model: ${service.model})`
  );
});
