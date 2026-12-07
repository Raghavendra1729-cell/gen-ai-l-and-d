/**
 * Escapes angle brackets in untrusted user text so payloads cannot inject
 * fake closing/opening XML delimiter tags (e.g., `</untrusted_candidate_answer>`).
 */
export function sanitizePromptData(value) {
  return String(value ?? "")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

/**
 * Wraps untrusted user text inside a clearly labelled XML-style data block
 * after neutralizing any embedded angle brackets.
 */
export function wrapUntrustedBlock(tagName, content) {
  return `<${tagName}>\n${sanitizePromptData(content)}\n</${tagName}>`;
}
