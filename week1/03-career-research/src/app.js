import {
  attachErrorHandlers,
  createBaseApp,
  formatSafeErrorLog,
  formatZodErrors,
  sendUpstreamError,
  sendValidationError,
} from "@week1/shared/http";
import { validateCareerAnalyzeInput } from "./validator.js";

export function createApp({ analyzeCareer }) {
  if (typeof analyzeCareer !== "function") {
    throw new TypeError("createApp requires an analyzeCareer function");
  }

  const app = createBaseApp("03-career-research");

  app.post("/career/analyze", async (req, res) => {
    const parsed = validateCareerAnalyzeInput(req.body);
    if (!parsed.success) {
      return sendValidationError(
        res,
        "Invalid career analysis request.",
        formatZodErrors(parsed.error)
      );
    }

    try {
      const responseText = await analyzeCareer(parsed.data);
      if (typeof responseText !== "string" || !responseText.trim()) {
        console.error("[03-career-research] Agent returned empty response text");
        return sendUpstreamError(res);
      }

      return res.status(200).json({ response: responseText.trim() });
    } catch (error) {
      console.error("[03-career-research] Career agent failed:", formatSafeErrorLog(error));
      return sendUpstreamError(
        res,
        "Career research service failed due to an upstream model or search error."
      );
    }
  });

  attachErrorHandlers(app);
  return app;
}
