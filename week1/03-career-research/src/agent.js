import { ChatGoogle } from "@langchain/google";
import { TavilySearch } from "@langchain/tavily";
import { createAgent } from "langchain";
import { getGeminiModel, requireEnv } from "@week1/shared/env";
import { extractFinalAgentText, extractSearchUrls } from "@week1/shared/extractText";
import { buildCareerSystemPrompt, buildCareerUserPrompt } from "./prompt.js";

export function logToolActivity(messages, logger = console.log, warn = console.warn) {
  if (!Array.isArray(messages)) return 0;
  let toolCallCount = 0;

  for (const msg of messages) {
    const toolCalls = msg?.tool_calls;
    if (Array.isArray(toolCalls) && toolCalls.length > 0) {
      for (const call of toolCalls) {
        toolCallCount += 1;
        logger("[03-career-research][TOOL CALL]", {
          name: call.name,
          args: call.args,
        });
      }
    }

    const msgType = typeof msg?._getType === "function" ? msg._getType() : msg?.type ?? msg?.role;
    if (msgType === "tool") {
      const serialized =
        typeof msg.content === "string"
          ? msg.content
          : JSON.stringify(msg.content) ?? "";
      const urls = extractSearchUrls(msg.content);
      logger("[03-career-research][TOOL RESULT]", {
        name: msg.name,
        status: msg.status ?? "success",
        urlCount: urls.length,
        ...(urls.length === 0 ? { preview: serialized.slice(0, 180) } : {}),
      });
      urls.forEach((url) => logger(`    url: ${url}`));
    }
  }

  if (toolCallCount === 0) {
    warn("[03-career-research][WARN] Agent completed without calling Tavily search tool.");
  }

  return toolCallCount;
}

export function createCareerResearchService() {
  requireEnv(["GEMINI_API_KEY", "TAVILY_API_KEY"]);

  const model = getGeminiModel();
  const llm = new ChatGoogle({
    model,
    apiKey: process.env.GEMINI_API_KEY,
    temperature: 0.2,
    maxRetries: 2,
    maxOutputTokens: 4096,
  });

  const searchTool = new TavilySearch({
    tavilyApiKey: process.env.TAVILY_API_KEY,
    maxResults: 5,
    topic: "general",
    searchDepth: "basic",
  });

  const agent = createAgent({
    model: llm,
    tools: [searchTool],
    systemPrompt: buildCareerSystemPrompt(),
  });

  return {
    model,
    llm,
    tools: [searchTool],
    agent,
    async analyzeCareer(profile) {
      const userPrompt = buildCareerUserPrompt(profile);
      const result = await agent.invoke(
        {
          messages: [{ role: "user", content: userPrompt }],
        },
        {
          recursionLimit: 10,
          signal: AbortSignal.timeout(45_000),
          callbacks: [
            {
              handleToolStart(toolMeta, input) {
                console.log("[03-career-research][TOOL START]", {
                  name: toolMeta?.name ?? "tavily_search",
                  input: String(input ?? "").slice(0, 180),
                });
              },
              handleToolError(err) {
                console.error(
                  "[03-career-research][TOOL ERROR]",
                  err instanceof Error ? err.message : "Tool execution failed"
                );
              },
            },
          ],
        }
      );

      logToolActivity(result?.messages);
      return extractFinalAgentText(result);
    },
  };
}
