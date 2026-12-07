import {
  attachErrorHandlers,
  createBaseApp,
  formatSafeErrorLog,
  formatZodErrors,
  sendUpstreamError,
  sendValidationError,
} from "@week1/shared/http";
import { validateSupportReplyInput } from "./validator.js";

export function createApp({ generateReply }) {
  if (typeof generateReply !== "function") {
    throw new TypeError("createApp requires a generateReply function");
  }

  const app = createBaseApp("01-customer-support");

  app.post("/support/reply", async (req, res) => {
    const parsed = validateSupportReplyInput(req.body);
    if (!parsed.success) {
      return sendValidationError(
        res,
        "Invalid support reply request.",
        formatZodErrors(parsed.error)
      );
    }

    try {
      const responseText = await generateReply(parsed.data);
      if (typeof responseText !== "string" || !responseText.trim()) {
        console.error("[01-customer-support] Upstream model returned empty text");
        return sendUpstreamError(res);
      }

      return res.status(200).json({ response: responseText.trim() });
    } catch (error) {
      console.error("[01-customer-support] Gemini SDK call failed:", formatSafeErrorLog(error));
      return sendUpstreamError(res);
    }
  });

  attachErrorHandlers(app);
  return app;
}
