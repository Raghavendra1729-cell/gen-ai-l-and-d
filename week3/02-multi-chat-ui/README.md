# 02 Many chats in React

A chat page with New Chat and a list of chats. Each chat has its own ID and messages, so topics do not mix. It uses the Map backend from Assignment 01.

Run `npm run server:01` and `npm run client:02` from `week3`, then open http://localhost:5302. Setup is in the [week3 README](../README.md).

## API it uses

| Call | When |
| --- | --- |
| `POST /api/tutor/chat` with `conversationId` and `prompt` | Send |
| `DELETE /api/tutor/conversations/:id` | Delete chat |

## State

```text
{ activeId, order: [ids], byId: { id: { id, title, messages, draft, pending, error } } }
```

- `src/chats.js` is a reducer with no React in it, so I can test it with Node.
- The ID comes from `crypto.randomUUID()`, once for the first chat and once for each New Chat. It is not made again for every message.
- The visible messages are always `byId[activeId].messages`.
- The first question becomes the title.

**Switching while a reply is loading:** this is allowed. The ID is kept before the request is sent, and the reply goes to that ID. So a late answer always lands in the chat that asked.

**When a request fails:** the error is shown, the question goes back into the box and no assistant message is added.

## Tests

| Test | What I saw |
| --- | --- |
| Two messages in chat A | Same UUID in both requests |
| New Chat | New UUID, no messages |
| Ask B about something said in A | B does not know |
| Go back to A and ask | Old messages are there and A remembers |
| Reply comes after switching | Goes to the chat that asked (`tests/02-multi-chat-ui.test.js`) |
| Gemini fails, backend returns 502 | Error shown, no fake answer, question back in the box |
| Empty input | Send is disabled |
| Refresh | The list is empty, because nothing is saved in the browser |

## Screenshots

New chat, blank:

![New chat](../screenshots/02-new-chat-blank.png)

Chat A remembers:

![Chat A](../screenshots/02-chat-a-remembers.png)

Chat B does not know it:

![Chat B](../screenshots/02-chat-b-knows-nothing.png)

Gemini fails. The error is shown and the question is back in the box:

![Failed request](../screenshots/02-failed-request.png)

After a refresh the list is empty:

![After refresh](../screenshots/02-after-refresh.png)

The conversation ID that is sent with every request is shown under the title. The two chats have different ones.

## Three different places

| Place | What it has | Ends when |
| --- | --- | --- |
| React state | What I see on the page | The page is refreshed |
| Server RAM (Map) | History for each ID | The server restarts |
| Model input | What the model knows for one answer | The answer is done |

After a refresh the server may still have the old chat, but the page has lost its ID.

**Delete chat (bonus):** it clears the server history of that ID first and then removes the chat from the page. Removing it only from the page would leave the messages in the server's memory.

## Demo

--video--
