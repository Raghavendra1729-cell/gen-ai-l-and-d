// Stage 1: no memory. The model sees only the current question.
export function createStatelessMemory() {
  return {
    getHistory: () => [],
    saveTurn: () => {},
    clear: () => {},
  };
}
