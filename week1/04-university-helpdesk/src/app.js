import {
  attachErrorHandlers,
  createBaseApp,
  formatSafeErrorLog,
  formatZodErrors,
  sendUpstreamError,
  sendValidationError,
} from "@week1/shared/http";
import { validateHelpdeskInput } from "./validator.js";

export function createApp({ answerQuestion }) {
  if (typeof answerQuestion !== "function") {
    throw new TypeError("createApp requires an answerQuestion function");
  }

  const app = createBaseApp("04-university-helpdesk");

  app.post("/helpdesk/chat", async (req, res) => {
    const parsed = validateHelpdeskInput(req.body);
    if (!parsed.success) {
      return sendValidationError(
        res,
        "Invalid helpdesk chat request.",
        formatZodErrors(parsed.error)
      );
    }

    try {
      const responseText = await answerQuestion(parsed.data.prompt);
      if (typeof responseText !== "string" || !responseText.trim()) {
        console.error("[04-university-helpdesk] Agent returned empty response text");
        return sendUpstreamError(res);
      }

      return res.status(200).json({ response: responseText.trim() });
    } catch (error) {
      console.error("[04-university-helpdesk] Helpdesk agent failed:", formatSafeErrorLog(error));
      return sendUpstreamError(res);
    }
  });

  attachErrorHandlers(app);
  return app;
}
