import { ChatGoogle } from "@langchain/google";
import { HttpError } from "./http.js";

// Gemini also sends text when it was cut off (MAX_TOKENS) or blocked (SAFETY).
// Half an answer must not be saved, so only a normal stop counts.
export function readReply(message) {
  const reason = message.response_metadata?.finish_reason;
  if (reason && reason !== "STOP") throw new Error(`Gemini stopped early: ${reason}`);
  return message.text;
}

// The model remembers nothing between calls. Whatever it should know has to be in `messages`.
export function createChatModel() {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey.startsWith("your_")) {
    throw new Error("Set GEMINI_API_KEY in week3/.env");
  }

  const llm = new ChatGoogle({
    model: process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite",
    apiKey,
    temperature: 0.4,
    maxRetries: 2,
    maxOutputTokens: 3000,
  });

  return async function generate(messages) {
    const reply = await llm.invoke(messages, { signal: AbortSignal.timeout(60_000) });
    return readReply(reply);
  };
}

export async function askModel(generate, messages) {
  let text;
  try {
    text = await generate(messages);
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
