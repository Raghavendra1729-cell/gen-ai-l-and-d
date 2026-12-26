// Stage 3: one history per conversation ID.
export function createMapMemory() {
  const conversations = new Map();

  return {
    // a copy, so nobody outside can change what is stored
    getHistory: (conversationId) => [...(conversations.get(conversationId) ?? [])],
    saveTurn: (conversationId, prompt, response) => {
      const history = conversations.get(conversationId) ?? [];
      conversations.set(conversationId, [
        ...history,
        { role: "user", content: prompt },
        { role: "assistant", content: response },
      ]);
    },
    clear: (conversationId) => {
      conversations.delete(conversationId);
    },
  };
}
