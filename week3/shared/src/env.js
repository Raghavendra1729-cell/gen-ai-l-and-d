import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

const weekFolder = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

export function loadEnv() {
  dotenv.config({ path: path.join(weekFolder, ".env"), quiet: true });
}
