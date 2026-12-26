// Stage 2: one array for everybody. It remembers, but it ignores the conversation ID,
// so one chat can read what another chat said. Kept only to show the problem.
export function createArrayMemory() {
  const messages = [];

  return {
    getHistory: () => [...messages],
    saveTurn: (_conversationId, prompt, response) => {
      messages.push({ role: "user", content: prompt }, { role: "assistant", content: response });
    },
    clear: () => {
      messages.length = 0;
    },
  };
}
