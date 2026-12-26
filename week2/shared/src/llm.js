import { ChatGoogle } from "@langchain/google";
import { HttpError } from "./http.js";

// Gemini also sends text when it was cut off (MAX_TOKENS) or blocked (SAFETY).
// Half an answer must not be saved, so only a normal stop counts.
export function readReply(message) {
  const reason = message.response_metadata?.finish_reason;
  if (reason && reason !== "STOP") throw new Error(`Gemini stopped early: ${reason}`);
  return message.text;
}

// All three assignments call Gemini through this one function.
// It takes a system prompt and a user prompt and gives back plain text.
export function createGenerator({ temperature = 0.4 } = {}) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey.startsWith("your_")) {
    throw new Error("Set GEMINI_API_KEY in week2/.env");
  }

  const llm = new ChatGoogle({
    model: process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite",
    apiKey,
    temperature,
    maxRetries: 2,
    maxOutputTokens: 6000,
  });

  return async function generate({ system, user }) {
    const message = await llm.invoke(
      [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
      { signal: AbortSignal.timeout(60_000) }
    );
    return readReply(message);
  };
}

// Any provider error or empty answer becomes a 502, so controllers never save a bad result.
export async function askModel(generate, prompts) {
  let text;
  try {
    text = await generate(prompts);
  } catch (error) {
    console.error("[model] call failed:", error.name);
    throw new HttpError(502, "The AI service failed. Please try again.");
  }

  if (typeof text !== "string" || !text.trim()) {
    console.error("[model] empty answer");
    throw new HttpError(502, "The AI service returned an empty answer. Please try again.");
  }
  return text.trim();
}
