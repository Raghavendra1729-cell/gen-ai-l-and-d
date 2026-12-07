import { GoogleGenAI } from "@google/genai";
import { getGeminiModel, requireEnv } from "@week1/shared/env";
import { extractModelText } from "@week1/shared/extractText";
import { buildSupportSystemInstruction, buildSupportUserPrompt } from "./policies.js";

function isTransientError(error) {
  const status = error?.status ?? error?.code;
  if (status === 429 || status === 503 || status === 500) return true;
  const msg = String(error?.message ?? "");
  return msg.includes('"code":503') || msg.includes('"code":429') || msg.includes("UNAVAILABLE");
}

/**
 * Creates a reusable native Gemini SDK support-reply service.
 * The GoogleGenAI client is instantiated once and reused across requests,
 * with bounded retry for transient upstream 503/429 spikes.
 */
export function createSupportService() {
  requireEnv(["GEMINI_API_KEY"]);

  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
  });
  const model = getGeminiModel();
  const systemInstruction = buildSupportSystemInstruction();

  return {
    model,
    async generateReply(input) {
      const prompt = buildSupportUserPrompt(input);
      const maxAttempts = 3;

      for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
        try {
          const result = await ai.models.generateContent({
            model,
            contents: prompt,
            config: {
              systemInstruction,
              temperature: 0.3,
              maxOutputTokens: 2048,
              abortSignal: AbortSignal.timeout(30_000),
            },
          });

          return extractModelText(result);
        } catch (error) {
          if (attempt < maxAttempts && isTransientError(error)) {
            await new Promise((r) => setTimeout(r, 800 * attempt));
            continue;
          }
          throw error;
        }
      }

      return "";
    },
  };
}
