# 01 Tutor with memory

A coding tutor that can answer follow-up questions. I built the memory in three stages to see why each one is needed.

Run it with `npm run server:01` from `week3`. Setup is in the [week3 README](../README.md).

## API

`POST /api/tutor/chat`

```json
{ "conversationId": "chat-1", "prompt": "I am a beginner learning closures. Explain with a small example." }
```

```json
{ "conversationId": "chat-1", "response": "..." }
```

`DELETE /api/tutor/conversations/:id` clears one chat and returns 204. The same ID then starts empty.

## The three stages

Each one is a file in `src/memory/`. `MEMORY_MODE` in `.env` picks one. The finished version is `map`, and it is the default.

I said "My preferred language is JavaScript" in chat A. Then I asked "Which programming language do I prefer?" in both chats:

| Stage | Chat A | Chat B |
| --- | --- | --- |
| `stateless` | Does not know | Does not know |
| `array` | JavaScript | JavaScript, this is wrong |
| `map` | JavaScript | Does not know |

With one array for everybody, chat B gets the messages of chat A. If these were two students, one could read what the other wrote. A Map with the conversation ID as key gives every chat its own list.

`npm run demo:01` prints the messages sent to the model in each stage. The output is in [01-stage-comparison.txt](../live-test-logs/01-stage-comparison.txt).

## How one message is handled

1. Check the ID and the prompt.
2. Read the history of this ID.
3. Send system prompt, history and the new question to Gemini.
4. Save the question and the answer together, only if the answer is not empty.

Because saving is the last step, a failed call leaves the history as it was, and the new question is never sent twice.

## Tests

| Test | What I saw |
| --- | --- |
| A likes JavaScript, B likes Python, ask both | A says JavaScript, B says Python |
| "Explain the previous example again, simpler" | Uses its last example |
| Clear chat A, ask again | A does not know any more |
| Ask B after clearing A | B still says Python |
| Restart the server | All chats are empty |
| Bad ID, empty prompt | 400 |
| Gemini fails | 502 |
| History after a failed, empty or cut off answer (npm test) | Unchanged |

Real responses: [live-test-logs/01-memory-tutor.md](../live-test-logs/01-memory-tutor.md)

## Limits

- An ID only separates chats. It does not prove who is asking.
- A Map is in the memory of the Node process, so it ends with the process.
- If a chat is cleared while its answer is still being written, that last turn is saved after the clear.
- Every turn adds two messages and nothing removes them, so a list can grow without end.

## Demo

--video--
