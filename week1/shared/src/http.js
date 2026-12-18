import express from "express";

export function createBaseApp(serviceName) {
  const app = express();
  app.disable("x-powered-by");

  // prints a header line for every request so the tool logs below it are easy to match
  let requestCounter = 0;
  app.use((req, _res, next) => {
    if (req.path !== "/health") {
      requestCounter += 1;
      console.log(`----- request ${requestCounter}: ${req.method} ${req.path} -----`);
    }
    next();
  });

  app.use((_req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "DENY");
    res.setHeader("Referrer-Policy", "no-referrer");
    next();
  });

  app.use(express.json({ limit: "64kb" }));

  app.get("/health", (_req, res) => {
    return res.status(200).json({ status: "ok", service: serviceName });
  });

  return app;
}

export function attachErrorHandlers(app) {
  app.use((err, _req, res, next) => {
    if (
      err &&
      (err.type === "entity.parse.failed" ||
        (err instanceof SyntaxError && err.status === 400 && "body" in err))
    ) {
      return res.status(400).json({
        error: "Request body must be valid JSON.",
      });
    }
    if (err && err.type === "entity.too.large") {
      return res.status(413).json({
        error: "Request payload exceeds the maximum allowed size.",
      });
    }
    return next(err);
  });

  app.use((_req, res) => {
    return res.status(404).json({
      error: "Endpoint not found.",
    });
  });

  app.use((err, _req, res, _next) => {
    const safeMsg = err instanceof Error ? err.message : "Unexpected error";
    console.error("[HTTP Error]", safeMsg);
    return res.status(500).json({
      error: "An internal server error occurred.",
    });
  });
}

export function formatZodErrors(zodError) {
  return zodError.issues.map((issue) => {
    const path = issue.path.length ? issue.path.join(".") : "body";
    return `${path}: ${issue.message}`;
  });
}

export function sendValidationError(res, message, details) {
  const payload = { error: message };
  if (details && details.length > 0) {
    payload.details = details;
  }
  return res.status(400).json(payload);
}

export function sendUpstreamError(
  res,
  message = "AI service failed to generate a valid response."
) {
  return res.status(502).json({ error: message });
}

export function formatSafeErrorLog(error) {
  const raw = error instanceof Error ? error.message : "Unknown upstream error";
  return raw.replace(/([?&](?:key|api_key|apiKey|token)=)[^&\s]+/gi, "$1[REDACTED]");
}
