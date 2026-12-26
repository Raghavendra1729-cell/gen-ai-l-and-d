import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "@week3/shared/api";

function newChat() {
  return { id: crypto.randomUUID(), title: "New chat", messages: [], pending: false, error: "" };
}

export default function App() {
  const [chats, setChats] = useState(() => [newChat()]);
  const [activeId, setActiveId] = useState(() => chats[0].id);
  const [draft, setDraft] = useState("");
  const [listError, setListError] = useState("");
  const bottom = useRef(null);

  const chat = chats.find((item) => item.id === activeId);

  const change = useCallback((id, update) => {
    setChats((current) => current.map((item) => (item.id === id ? { ...item, ...update(item) } : item)));
  }, []);

  // messages: null means "saved on the server, not loaded yet"
  const loadList = useCallback(async () => {
    try {
      const saved = await api("/conversations");
      setChats((current) => {
        const known = new Set(current.map((item) => item.id));
        const added = saved
          .filter((item) => !known.has(item.id))
          .map((item) => ({ ...newChat(), id: item.id, title: item.title, messages: null }));
        return [...current, ...added];
      });
      setListError("");
    } catch (error) {
      setListError(error.message);
    }
  }, []);

  useEffect(() => {
    loadList();
  }, [loadList]);

  useEffect(() => {
    bottom.current?.scrollIntoView({ block: "end" });
  }, [chat.messages?.length, chat.pending, chat.id]);

  async function open(item) {
    setActiveId(item.id);
    setDraft("");
    if (item.messages) return;
    change(item.id, () => ({ error: "" }));
    try {
      const { messages } = await api(`/conversations/${item.id}/messages`);
      // if a newer copy is already there, keep that one
      change(item.id, (current) => (current.messages ? {} : { messages }));
    } catch (error) {
      change(item.id, () => ({ error: error.message }));
    }
  }

  function startNew() {
    const created = newChat();
    setChats((current) => [created, ...current]);
    setActiveId(created.id);
    setDraft("");
  }

  async function send(event) {
    event.preventDefault();
    const text = draft.trim();
    if (!text || chat.pending || !chat.messages) return;

    const id = chat.id; // the answer goes to the chat that asked, even after switching
    setDraft("");
    change(id, (current) => ({
      title: current.messages.length === 0 ? text.slice(0, 100) : current.title,
      messages: [...current.messages, { role: "user", content: text }],
      pending: true,
      error: "",
    }));

    try {
      const { response } = await api("/ai/chat", {
        method: "POST",
        body: { conversationId: id, prompt: text },
      });
      change(id, (current) => ({
        messages: [...current.messages, { role: "assistant", content: response }],
        pending: false,
      }));
    } catch (error) {
      // nothing was saved, so the question leaves the transcript and is shown in the error
      change(id, (current) => ({
        title: current.messages.length === 1 ? "New chat" : current.title,
        messages: current.messages.slice(0, -1),
        pending: false,
        error: `${error.message} Your question was not saved: "${text}"`,
      }));
    }
  }

  return (
    <div className="layout">
      <aside className="sidebar">
        <h1>Study Chat</h1>
        <button className="primary" onClick={startNew}>New chat</button>
        {listError && (
          <p className="error" role="alert" style={{ marginTop: 10 }}>
            {listError} <button onClick={loadList}>Retry</button>
          </p>
        )}
        <ul>
          {chats.map((item) => (
            <li key={item.id}>
              <button className="chat-link" aria-current={item.id === activeId} onClick={() => open(item)}>
                {item.title}
                {item.pending ? " (waiting)" : ""}
              </button>
            </li>
          ))}
        </ul>
      </aside>

      <main className="chat">
        <header>
          <h2>{chat.title}</h2>
          <p>Conversation ID: {chat.id}</p>
        </header>
        <div className="messages" aria-live="polite">
          {!chat.messages && !chat.error && <p role="status">Loading messages...</p>}
          {chat.messages?.length === 0 && <p>Ask a study question to start. Chats are saved in MongoDB.</p>}
          {chat.messages?.map((message, index) => (
            <div className={`bubble ${message.role}`} key={index}>{message.content}</div>
          ))}
          {chat.pending && <p role="status">Writing an answer...</p>}
          <div ref={bottom} />
        </div>
        <form className="composer" onSubmit={send}>
          {chat.error && <p className="error" role="alert">{chat.error}</p>}
          {!chat.messages && chat.error && (
            <button type="button" onClick={() => open(chat)}>Load again</button>
          )}
          <label htmlFor="prompt">Your question</label>
          <textarea id="prompt" value={draft} maxLength={8000} onChange={(event) => setDraft(event.target.value)} />
          <button className="primary" disabled={chat.pending || !chat.messages || !draft.trim()}>
            {chat.pending ? "Waiting..." : "Send"}
          </button>
        </form>
      </main>
    </div>
  );
}
