const IGNORED_BLOCK_TYPES = new Set([
  "thinking",
  "reasoning",
  "tool_use",
  "tool_call",
  "function_call",
]);

/**
 * Extracts visible plain text from strings or structured LangChain content block arrays.
 * Explicitly excludes Gemini thought blocks (`block.thought === true`), reasoning blocks,
 * and tool-call blocks so internal reasoning or raw tool traces never leak to HTTP clients.
 */
export function extractTextFromContent(content) {
  if (typeof content === "string") {
    return content.trim();
  }

  if (Array.isArray(content)) {
    const parts = [];
    for (const block of content) {
      if (typeof block === "string") {
        parts.push(block);
      } else if (block && typeof block === "object") {
        if (block.thought === true) continue;
        if (typeof block.type === "string" && IGNORED_BLOCK_TYPES.has(block.type)) {
          continue;
        }
        const isTextBlock = block.type === undefined || block.type === "text";
        if (isTextBlock && typeof block.text === "string") {
          parts.push(block.text);
        } else if (block.type === "text" && typeof block.content === "string") {
          parts.push(block.content);
        }
      }
    }
    return parts.join("").trim();
  }

  return "";
}

/**
 * Extracts visible AI text from a LangChain AIMessage or GoogleGenAI SDK response.
 * When `result.content` is an array of structured blocks (e.g., LangChain AIMessage),
 * filters blocks first so `{ thought: true, type: "text", text: "..." }` is excluded.
 */
export function extractModelText(result) {
  if (!result) return "";
  if (typeof result === "string") return result.trim();

  if (Array.isArray(result.content)) {
    return extractTextFromContent(result.content);
  }

  if (typeof result.content === "string") {
    return result.content.trim();
  }

  if (typeof result.text === "string") {
    return result.text.trim();
  }

  return "";
}

function getMessageType(message) {
  if (!message || typeof message !== "object") return "";
  const raw =
    typeof message._getType === "function"
      ? message._getType()
      : message.type ?? message.role ?? "";
  return String(raw).toLowerCase();
}

/**
 * Extracts the final assistant message text from a LangChain `createAgent()` invocation.
 * Only accepts a terminal AI/assistant message without pending `tool_calls`, so neither
 * raw tool outputs nor intermediate pre-tool preamble messages are returned as final text.
 */
export function extractFinalAgentText(agentResult) {
  if (!agentResult || !Array.isArray(agentResult.messages) || agentResult.messages.length === 0) {
    return "";
  }

  const lastMessage = agentResult.messages.at(-1);
  const lastType = getMessageType(lastMessage);
  if (lastType !== "ai" && lastType !== "assistant") {
    return "";
  }

  if (Array.isArray(lastMessage.tool_calls) && lastMessage.tool_calls.length > 0) {
    return "";
  }

  return extractModelText(lastMessage);
}
