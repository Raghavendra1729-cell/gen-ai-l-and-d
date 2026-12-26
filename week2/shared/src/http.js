import express from "express";

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function createBaseApp() {
  const app = express();
  app.disable("x-powered-by");
  // 50,000 characters of plan text can be more than 100kb once it is encoded
  app.use(express.json({ limit: "300kb" }));
  app.get("/health", (_req, res) => res.json({ status: "ok" }));
  return app;
}

export function attachErrorHandlers(app) {
  app.use((_req, res) => res.status(404).json({ error: "Route not found." }));

  // Express 5 sends rejected async handlers here by itself
  app.use((error, _req, res, _next) => {
    if (error instanceof HttpError) {
      return res.status(error.status).json({ error: error.message });
    }
    if (error.type === "entity.parse.failed") {
      return res.status(400).json({ error: "The request body is not valid JSON." });
    }
    if (error.type === "entity.too.large") {
      return res.status(413).json({ error: "The request body is too large." });
    }
    if (error.name === "ValidationError") {
      const message = Object.values(error.errors)[0]?.message ?? "Invalid data.";
      return res.status(400).json({ error: message });
    }
    // other bad requests that Express finds itself, like a broken % code in the URL
    if (error.status >= 400 && error.status < 500) {
      return res.status(error.status).json({ error: "The request is not valid." });
    }
    console.error("[server]", error.name);
    return res.status(500).json({ error: "Something went wrong with the database or server." });
  });
}
