import { buildMessages, requireConversationId, requirePrompt } from "@week3/shared/chat";
import { attachErrorHandlers, createBaseApp, HttpError } from "@week3/shared/http";
import { askModel } from "@week3/shared/llm";
import { CHAT_SYSTEM_PROMPT } from "./chatPrompt.js";
import { conversationExists, getHistory, listConversations, saveTurn } from "./services/history.js";

export function createApp({ generate }) {
  const app = createBaseApp();

  app.post("/api/ai/chat", async (req, res) => {
    const conversationId = requireConversationId(req.body?.conversationId);
    const prompt = requirePrompt(req.body?.prompt);

    const history = await getHistory(conversationId);
    const response = await askModel(generate, buildMessages(CHAT_SYSTEM_PROMPT, history, prompt));

    // wait for MongoDB before saying that it worked
    await saveTurn(conversationId, prompt, response);
    res.json({ conversationId, response });
  });

  // The two routes below only read from MongoDB. They never call the model.
  app.get("/api/conversations", async (_req, res) => {
    res.json(await listConversations());
  });

  app.get("/api/conversations/:id/messages", async (req, res) => {
    const conversationId = requireConversationId(req.params.id);
    if (!(await conversationExists(conversationId))) {
      throw new HttpError(404, "Conversation not found.");
    }
    res.json({ conversationId, messages: await getHistory(conversationId) });
  });

  attachErrorHandlers(app);
  return app;
}
