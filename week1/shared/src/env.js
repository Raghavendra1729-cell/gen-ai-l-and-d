import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WORKSPACE_ROOT = path.resolve(__dirname, "../..");

const PLACEHOLDER_VALUES = new Set([
  "your_gemini_api_key_here",
  "your_tavily_api_key_here",
  "your_api_key_here",
]);

/**
 * Loads environment variables from the assignment directory first (if provided),
 * then falls back to the workspace root .env file without overriding existing values.
 * Never logs secret values.
 */
export function loadEnv(assignmentDir) {
  if (assignmentDir) {
    dotenv.config({ path: path.join(assignmentDir, ".env"), quiet: true });
  }
  dotenv.config({ path: path.join(WORKSPACE_ROOT, ".env"), quiet: true });
}

/**
 * Verifies required environment variables exist, are non-empty, and are not
 * unedited .env.example placeholder strings. Never prints secret values.
 */
export function requireEnv(keys) {
  const missing = keys.filter((key) => {
    const val = process.env[key];
    if (typeof val !== "string") return true;
    const trimmed = val.trim();
    return !trimmed || PLACEHOLDER_VALUES.has(trimmed.toLowerCase());
  });

  if (missing.length > 0) {
    throw new Error(
      `Missing or placeholder environment variable(s): ${missing.join(", ")}. ` +
        "Copy .env.example to .env and configure your real credentials."
    );
  }
}

export function getGeminiModel() {
  return process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";
}

export function getPort(defaultPort) {
  const raw = process.env.PORT?.trim();
  if (!raw) return defaultPort;
  const parsed = Number(raw);
  if (!Number.isInteger(parsed) || parsed < 1 || parsed > 65535) {
    throw new Error(`Invalid PORT value: ${raw}`);
  }
  return parsed;
}
