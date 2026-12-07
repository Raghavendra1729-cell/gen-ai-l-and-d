import express from "express";

/**
 * Creates an Express app with baseline security headers, bounded JSON parsing,
 * a health endpoint, and clean malformed-JSON error handling.
 */
export function createBaseApp(serviceName) {
  const app = express();
  app.disable("x-powered-by");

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

/**
 * Attaches terminal JSON syntax error, 404, and fallback error handlers.
 * Call after registering application routes.
 */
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

/**
 * Formats Zod validation issues into concise client-safe messages.
 */
export function formatZodErrors(zodError) {
  return zodError.issues.map((issue) => {
    const path = issue.path.length ? issue.path.join(".") : "body";
    return `${path}: ${issue.message}`;
  });
}

/**
 * Sends a standardized HTTP 400 validation error.
 */
export function sendValidationError(res, message, details) {
  const payload = { error: message };
  if (details && details.length > 0) {
    payload.details = details;
  }
  return res.status(400).json(payload);
}

/**
 * Sends a generic HTTP 502 upstream AI failure response without leaking internals.
 */
export function sendUpstreamError(
  res,
  message = "AI service failed to generate a valid response."
) {
  return res.status(502).json({ error: message });
}

/**
 * Produces a concise, redacted server-side error string (never dumping full SDK objects
 * or query-string API keys).
 */
export function formatSafeErrorLog(error) {
  const raw = error instanceof Error ? error.message : "Unknown upstream error";
  return raw.replace(/([?&](?:key|api_key|apiKey|token)=)[^&\s]+/gi, "$1[REDACTED]");
}
