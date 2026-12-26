// All the chat state lives here as plain functions, so it can be tested without a browser.
// state = { activeId, order: [ids, newest first], byId: { id: chat } }

function emptyChat(id) {
  return { id, title: "New chat", messages: [], draft: "", pending: false, error: "" };
}

export function createState(id) {
  return { activeId: id, order: [id], byId: { [id]: emptyChat(id) } };
}

function updateChat(state, id, change) {
  const chat = state.byId[id];
  if (!chat) return state; // the chat was deleted meanwhile
  return { ...state, byId: { ...state.byId, [id]: { ...chat, ...change(chat) } } };
}

export function chatReducer(state, action) {
  const { type, id } = action;

  switch (type) {
    case "new":
      return {
        activeId: id,
        order: [id, ...state.order],
        byId: { ...state.byId, [id]: emptyChat(id) },
      };

    case "select":
      return state.byId[id] ? { ...state, activeId: id } : state;

    case "type":
      return updateChat(state, id, () => ({ draft: action.text }));

    case "send":
      return updateChat(state, id, (chat) => ({
        // the first question becomes the title
        title: chat.messages.length === 0 ? action.text.slice(0, 40) : chat.title,
        messages: [...chat.messages, { role: "user", content: action.text }],
        draft: "",
        pending: true,
        error: "",
      }));

    case "reply":
      return updateChat(state, id, (chat) => ({
        messages: [...chat.messages, { role: "assistant", content: action.text }],
        pending: false,
      }));

    // The server did not save this turn, so the question goes back to the box to send again.
    case "fail":
      return updateChat(state, id, (chat) => {
        const failed = chat.messages.at(-1);
        const messages = chat.messages.slice(0, -1);
        return {
          title: messages.length === 0 ? "New chat" : chat.title,
          messages,
          draft: chat.draft || failed.content,
          pending: false,
          error: action.message,
        };
      });

    case "deleteFailed":
      return updateChat(state, id, () => ({ error: action.message }));

    case "delete": {
      if (!state.byId[id]) return state;
      const { [id]: _removed, ...byId } = state.byId;
      const order = state.order.filter((item) => item !== id);
      if (order.length === 0) return createState(action.replacementId);
      return { activeId: state.activeId === id ? order[0] : state.activeId, order, byId };
    }

    default:
      return state;
  }
}
