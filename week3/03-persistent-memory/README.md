# 03 Chats saved in MongoDB

The same chat, but the history is in MongoDB. It is still there after the server restarts or the page is refreshed.

Run `npm run server:03` and `npm run client:03` from `week3`, then open http://localhost:5303. Setup is in the [week3 README](../README.md).

## API

| Method and path | Result |
| --- | --- |
| `POST /api/ai/chat` | `{ "conversationId": "...", "response": "..." }` |
| `GET /api/conversations` | `[{ "id": "...", "title": "...", "updatedAt": "..." }]`, latest first |
| `GET /api/conversations/:id/messages` | `{ "conversationId": "...", "messages": [{ "role": "user", "content": "..." }] }`, or 404 |

The chat request is the same as before: `{ "conversationId": "chat-1", "prompt": "..." }`. The two GET routes only read from MongoDB. They never call Gemini.

## Data

| Collection | Fields |
| --- | --- |
| Conversation | `_id` (string from the client), `title` (first 100 characters of the first prompt), `createdAt`, `updatedAt` |
| Message | `_id`, `conversationId`, `role`, `content`, `createdAt`, `updatedAt` |

Messages have an index on `conversationId`, `createdAt` and `_id`. `conversationId` is only a reference. MongoDB does not check that the conversation exists.

## From database to model

```text
Message.find({ conversationId })
  .sort({ createdAt: 1, _id: 1 })      oldest first, _id decides if the time is equal
  .select("role content").lean()       plain objects
  -> [{ role, content }, ...]
  -> [system prompt, ...history, new question]
```

After a good answer:

1. `updateOne` with `upsert` makes the conversation if it is new. `$setOnInsert` sets the title only the first time.
2. `insertMany` saves the question and the answer.
3. Only then the client gets 200.

These are separate writes and not one atomic step. MongoDB can also save the question and then fail on the answer. In that case the saved half is deleted again, so a retry does not send the question twice. The client gets 500. A new conversation can then be in the list with no messages. If the database is gone, this cleanup can fail too. A MongoDB transaction would fix all of it, but it needs a replica set.

## Tests

| Test | What I saw |
| --- | --- |
| First message with a new ID | 1 conversation, 2 messages |
| Second message | Same conversation and title, 4 messages |
| Restart the server, ask "Which exam am I preparing for?" | "You are preparing for a DBMS exam." |
| Ask the same with another ID | Does not know |
| List of conversations | Right titles, latest first |
| Messages of a known and an unknown ID | In order, 404 |
| Bad ID or empty prompt | 400 |
| Gemini fails | 502, nothing saved |
| Only half of a turn can be saved (npm test) | 500, the half is removed |
| Database down (npm test) | 500, Gemini not called |
| Refresh the page and open an old chat | All messages are there |

Real responses and the saved records: [live-test-logs/03-persistent-memory.md](../live-test-logs/03-persistent-memory.md)

## Screenshot

Old chat opened again after loading the page:

![Reopened chat](../screenshots/03-chat-reopened.png)

## Limits

- There is no login. Anyone who has the ID can read the chat.
- Two questions in the same chat at the same time are both answered from the old history, and their messages can mix.
- The full history is sent every time and it keeps growing.

## Demo

--video--
