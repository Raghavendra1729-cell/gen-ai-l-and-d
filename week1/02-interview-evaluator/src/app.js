import {
  attachErrorHandlers,
  createBaseApp,
  formatSafeErrorLog,
  formatZodErrors,
  sendUpstreamError,
  sendValidationError,
} from "@week1/shared/http";
import { validateInterviewInput } from "./validator.js";

export function createApp({ evaluateAnswer }) {
  if (typeof evaluateAnswer !== "function") {
    throw new TypeError("createApp requires an evaluateAnswer function");
  }

  const app = createBaseApp("02-interview-evaluator");

  app.post("/interview/evaluate", async (req, res) => {
    const parsed = validateInterviewInput(req.body);
    if (!parsed.success) {
      return sendValidationError(
        res,
        "Invalid interview evaluation request.",
        formatZodErrors(parsed.error)
      );
    }

    try {
      const responseText = await evaluateAnswer(parsed.data);
      if (typeof responseText !== "string" || !responseText.trim()) {
        console.error("[02-interview-evaluator] Upstream model returned empty text");
        return sendUpstreamError(res);
      }

      return res.status(200).json({ response: responseText.trim() });
    } catch (error) {
      console.error("[02-interview-evaluator] LangChain invocation failed:", formatSafeErrorLog(error));
      return sendUpstreamError(res);
    }
  });

  attachErrorHandlers(app);
  return app;
}
