import { useEffect, useReducer, useRef } from "react";
import { api } from "@week3/shared/api";
import { chatReducer, createState } from "./chats.js";

export default function App() {
  // the third argument runs only once, so the first chat keeps its ID on every render
  const [state, dispatch] = useReducer(chatReducer, undefined, () => createState(crypto.randomUUID()));
  const chat = state.byId[state.activeId];
  const bottom = useRef(null);

  useEffect(() => {
    bottom.current?.scrollIntoView({ block: "end" });
  }, [chat.messages.length, chat.pending, chat.id]);

  async function send(event) {
    event.preventDefault();
    const text = chat.draft.trim();
    if (!text || chat.pending) return;

    // Remember which chat asked. The user may be looking at another one when the answer comes.
    const id = chat.id;
    dispatch({ type: "send", id, text });
    try {
      const { response } = await api("/tutor/chat", {
        method: "POST",
        body: { conversationId: id, prompt: text },
      });
      dispatch({ type: "reply", id, text: response });
    } catch (error) {
      dispatch({ type: "fail", id, message: error.message });
    }
  }

  // Clears the server history of this ID first, then the copy on the screen.
  async function remove(id) {
    try {
      await api(`/tutor/conversations/${id}`, { method: "DELETE" });
      dispatch({ type: "delete", id, replacementId: crypto.randomUUID() });
    } catch (error) {
      dispatch({ type: "deleteFailed", id, message: `Chat not deleted. ${error.message}` });
    }
  }

  return (
    <div className="layout">
      <aside className="sidebar">
        <h1>Tutor Chat</h1>
        <button className="primary" onClick={() => dispatch({ type: "new", id: crypto.randomUUID() })}>
          New chat
        </button>
        <ul>
          {state.order.map((id) => {
            const item = state.byId[id];
            return (
              <li key={id}>
                <button
                  className="chat-link"
                  aria-current={id === state.activeId}
                  onClick={() => dispatch({ type: "select", id })}
                >
                  {item.title}
                  {item.pending ? " (waiting)" : ""}
                </button>
                <button
                  className="delete"
                  aria-label={`Delete ${item.title}`}
                  disabled={item.pending}
                  onClick={() => remove(id)}
                >
                  ×
                </button>
              </li>
            );
          })}
        </ul>
      </aside>

      <main className="chat">
        <header>
          <h2>{chat.title}</h2>
          <p>Conversation ID: {chat.id}</p>
        </header>
        <div className="messages" aria-live="polite">
          {chat.messages.length === 0 && <p>Ask a coding question to start. Chats are gone after a refresh.</p>}
          {chat.messages.map((message, index) => (
            <div className={`bubble ${message.role}`} key={index}>{message.content}</div>
          ))}
          {chat.pending && <p role="status">The tutor is typing...</p>}
          <div ref={bottom} />
        </div>
        <form className="composer" onSubmit={send}>
          {chat.error && <p className="error" role="alert">{chat.error}</p>}
          <label htmlFor="prompt">Your question</label>
          <textarea
            id="prompt"
            value={chat.draft}
            maxLength={8000}
            onChange={(event) => dispatch({ type: "type", id: chat.id, text: event.target.value })}
          />
          <button className="primary" disabled={chat.pending || !chat.draft.trim()}>
            {chat.pending ? "Waiting..." : "Send"}
          </button>
        </form>
      </main>
    </div>
  );
}
