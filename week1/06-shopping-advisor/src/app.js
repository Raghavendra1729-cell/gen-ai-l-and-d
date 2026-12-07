import {
  attachErrorHandlers,
  createBaseApp,
  formatSafeErrorLog,
  formatZodErrors,
  sendUpstreamError,
  sendValidationError,
} from "@week1/shared/http";
import { validateShoppingInput } from "./validator.js";

export function createApp({ handleChat }) {
  if (typeof handleChat !== "function") {
    throw new TypeError("createApp requires a handleChat function");
  }

  const app = createBaseApp("06-shopping-advisor");

  app.post("/shopping/chat", async (req, res) => {
    const parsed = validateShoppingInput(req.body);
    if (!parsed.success) {
      return sendValidationError(
        res,
        "Invalid shopping advisor request.",
        formatZodErrors(parsed.error)
      );
    }

    try {
      const responseText = await handleChat(parsed.data.prompt);
      if (typeof responseText !== "string" || !responseText.trim()) {
        console.error("[06-shopping-advisor] Agent returned empty response text");
        return sendUpstreamError(res);
      }

      return res.status(200).json({ response: responseText.trim() });
    } catch (error) {
      console.error("[06-shopping-advisor] Shopping agent failed:", formatSafeErrorLog(error));
      return sendUpstreamError(
        res,
        "Shopping advisor service failed due to an upstream model or search error."
      );
    }
  });

  attachErrorHandlers(app);
  return app;
}
