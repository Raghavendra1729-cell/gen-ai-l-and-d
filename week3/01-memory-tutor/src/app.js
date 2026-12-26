import { buildMessages, requireConversationId, requirePrompt } from "@week3/shared/chat";
import { attachErrorHandlers, createBaseApp } from "@week3/shared/http";
import { askModel } from "@week3/shared/llm";
import { TUTOR_SYSTEM_PROMPT } from "./tutorPrompt.js";

export function createApp({ generate, memory }) {
  const app = createBaseApp();

  app.post("/api/tutor/chat", async (req, res) => {
    const conversationId = requireConversationId(req.body?.conversationId);
    const prompt = requirePrompt(req.body?.prompt);

    const history = memory.getHistory(conversationId);
    const response = await askModel(generate, buildMessages(TUTOR_SYSTEM_PROMPT, history, prompt));

    // Saved only now. If the model failed, askModel threw and the history is as it was.
    memory.saveTurn(conversationId, prompt, response);
    res.json({ conversationId, response });
  });

  app.delete("/api/tutor/conversations/:id", (req, res) => {
    memory.clear(requireConversationId(req.params.id));
    res.status(204).end();
  });

  attachErrorHandlers(app);
  return app;
}
