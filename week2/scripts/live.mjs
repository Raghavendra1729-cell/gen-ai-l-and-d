// Small helper for the live tests: starts a server, sends requests, writes a markdown log.
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

export async function startServer(entry, port, env = {}) {
  const child = spawn(process.execPath, [entry], {
    cwd: root,
    stdio: ["ignore", "pipe", "inherit"],
    env: { ...process.env, ...env },
  });
  let exited = false;
  child.on("exit", () => {
    exited = true;
  });
  for (let attempt = 0; attempt < 60; attempt += 1) {
    if (exited) throw new Error(`${entry} stopped. Is the port free, and is MongoDB running?`);
    const ok = await fetch(`http://127.0.0.1:${port}/health`).then((res) => res.ok, () => false);
    if (ok) break;
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  return {
    stop: () =>
      new Promise((resolve) => {
        if (exited) return resolve();
        child.once("exit", resolve);
        child.kill();
      }),
  };
}

export function createLog(name, port) {
  const lines = [`# Live run: ${name}`, "", `Model: ${process.env.GEMINI_MODEL}, run on ${new Date().toISOString().slice(0, 10)}. All data is made up.`];
  let failed = 0;

  return {
    async step(label, method, url, body, expected) {
      const response = await fetch(`http://127.0.0.1:${port}${url}`, {
        method,
        headers: { "Content-Type": "application/json" },
        body: body ? JSON.stringify(body) : undefined,
      });
      const text = await response.text();
      const data = text ? JSON.parse(text) : null;
      const ok = response.status === expected;
      if (!ok) failed += 1;
      console.log(`${ok ? "PASS" : "FAIL"} ${name}: ${label} (${response.status})`);
      lines.push("", `## ${label}`, "", `\`${method} ${url}\` gave ${response.status} (expected ${expected})`);
      if (body) lines.push("", "Request:", "", "```json", JSON.stringify(body, null, 2), "```");
      if (data) lines.push("", "Response:", "", "```json", JSON.stringify(data, null, 2), "```");
      return data;
    },
    note(text) {
      lines.push("", text);
    },
    save() {
      const folder = path.join(root, "live-test-logs");
      fs.mkdirSync(folder, { recursive: true });
      fs.writeFileSync(path.join(folder, `${name}.md`), `${lines.join("\n")}\n`);
      return failed;
    },
  };
}
