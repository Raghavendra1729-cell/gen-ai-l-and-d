import { HttpError } from "./http.js";

const PROMPT_MAX_LENGTH = 8000;

export function requireConversationId(value) {
  if (typeof value !== "string" || !/^[A-Za-z0-9_-]{1,100}$/.test(value)) {
    throw new HttpError(
      400,
      "Conversation ID must be 1 to 100 letters, digits, hyphens or underscores."
    );
  }
  return value;
}

export function requirePrompt(value) {
  if (typeof value !== "string" || !value.trim()) {
    throw new HttpError(400, "Prompt is required.");
  }
  const prompt = value.trim();
  if (prompt.length > PROMPT_MAX_LENGTH) {
    throw new HttpError(400, `Prompt must be at most ${PROMPT_MAX_LENGTH} characters.`);
  }
  return prompt;
}

// Order: my rules, then the old messages, then the new question exactly once.
export function buildMessages(systemPrompt, history, prompt) {
  return [
    { role: "system", content: systemPrompt },
    ...history,
    { role: "user", content: prompt },
  ];
}
