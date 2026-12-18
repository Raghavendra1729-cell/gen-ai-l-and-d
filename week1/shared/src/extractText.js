const IGNORED_BLOCK_TYPES = new Set([
  "thinking",
  "reasoning",
  "tool_use",
  "tool_call",
  "function_call",
]);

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

// only the last AI message counts, never tool messages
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
