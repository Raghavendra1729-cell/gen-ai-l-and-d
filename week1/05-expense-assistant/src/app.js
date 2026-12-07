import {
  attachErrorHandlers,
  createBaseApp,
  formatSafeErrorLog,
  formatZodErrors,
  sendUpstreamError,
  sendValidationError,
} from "@week1/shared/http";
import { validateExpenseChatInput } from "./validator.js";

export function createApp({ handleChat }) {
  if (typeof handleChat !== "function") {
    throw new TypeError("createApp requires a handleChat function");
  }

  const app = createBaseApp("05-expense-assistant");

  app.post("/expenses/chat", async (req, res) => {
    const parsed = validateExpenseChatInput(req.body);
    if (!parsed.success) {
      return sendValidationError(
        res,
        "Invalid expense chat request.",
        formatZodErrors(parsed.error)
      );
    }

    try {
      const responseText = await handleChat(parsed.data);
      if (typeof responseText !== "string" || !responseText.trim()) {
        console.error("[05-expense-assistant] Agent returned empty response text");
        return sendUpstreamError(res);
      }

      return res.status(200).json({ response: responseText.trim() });
    } catch (error) {
      console.error("[05-expense-assistant] Expense agent failed:", formatSafeErrorLog(error));
      return sendUpstreamError(res);
    }
  });

  attachErrorHandlers(app);
  return app;
}
