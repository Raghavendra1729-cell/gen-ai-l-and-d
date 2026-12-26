// Puts saved data or user text inside tags. < and > are escaped so the text cannot close the tag
// and pretend to be part of my instructions.
export function dataBlock(tag, value) {
  const safe = String(value ?? "")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
  return `<${tag}>\n${safe}\n</${tag}>`;
}
