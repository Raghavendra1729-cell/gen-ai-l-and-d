import { ChatGoogle } from "@langchain/google";
import { getGeminiModel, requireEnv } from "@week1/shared/env";
import { collapseStrayNewlines, extractModelText } from "@week1/shared/extractText";
import { EVALUATION_LABELS, buildEvaluatorSystemPrompt, buildEvaluatorUserPrompt } from "./rubric.js";

export function createInterviewEvaluatorService() {
  requireEnv(["GEMINI_API_KEY"]);

  const model = getGeminiModel();
  const llm = new ChatGoogle({
    model,
    apiKey: process.env.GEMINI_API_KEY,
    temperature: 0.2,
    maxRetries: 2,
    maxOutputTokens: 3072,
  });

  const systemPrompt = buildEvaluatorSystemPrompt();

  return {
    model,
    llm,
    async evaluateAnswer(input) {
      const userPrompt = buildEvaluatorUserPrompt(input);
      const aiMessage = await llm.invoke(
        [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        { signal: AbortSignal.timeout(30_000) }
      );

      return collapseStrayNewlines(extractModelText(aiMessage), EVALUATION_LABELS);
    },
  };
}
