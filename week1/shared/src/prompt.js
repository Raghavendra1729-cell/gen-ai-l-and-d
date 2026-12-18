// escape < and > so user text cannot close my data tags
export function sanitizePromptData(value) {
  return String(value ?? "")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

export function wrapUntrustedBlock(tagName, content) {
  return `<${tagName}>\n${sanitizePromptData(content)}\n</${tagName}>`;
}
