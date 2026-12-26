# Week 3 assignments (01 to 03)

Chat memory without a memory library. First in RAM, then a chat page on top of it, then in MongoDB.

| # | Folder | What it does | API | React |
| --- | --- | --- | ---: | ---: |
| 01 | [01-memory-tutor](01-memory-tutor/README.md) | Tutor with no memory, one array, and a Map | 4201 | |
| 02 | [02-multi-chat-ui](02-multi-chat-ui/README.md) | React page with many separate chats | uses 01 | 5302 |
| 03 | [03-persistent-memory](03-persistent-memory/README.md) | Chats saved in MongoDB | 4203 | 5303 |

I also did the bonus parts: unit tests for the memory (01), deleting a chat (02) and opening old chats after a refresh (03).

## Setup

You need Node.js 20 or newer and a Gemini API key. 03 also needs MongoDB.

```bash
cd week3
npm install
cp .env.example .env
```

Fill in `GEMINI_API_KEY`, `GEMINI_MODEL` and `MONGO_URI`. If you have Docker, this starts a local MongoDB:

```bash
docker run -d --name week3-mongo -p 127.0.0.1:27017:27017 mongo:7
```

## Run

```bash
npm run server:01    # tutor API, needed for 01 and 02
npm run demo:01      # prints what the model gets in each stage
npm run client:02    # http://localhost:5302
npm run server:03    # API with MongoDB
npm run client:03    # http://localhost:5303
```

## The main idea

The model remembers nothing between two calls. The app has to send the old messages again every time:

```text
system prompt
old user message
old assistant message
...
new question      (only once)
```

Saving messages in a database is not enough either. They help only when the app reads them and puts them in the next request.

## Status codes

400 for a bad ID or prompt, 404 for an unknown conversation, 502 when Gemini fails or the answer is empty, cut off or blocked, 500 for a database error. Errors look like `{ "error": "short message" }`. A conversation ID is 1 to 100 letters, digits, hyphens or underscores.

## Tests

```bash
npm test                    # no API key needed
npm run test:live           # real Gemini, 03 also needs MongoDB
npm run test:live -- 01     # only one
```

All tests pass. In the test tables, "(npm test)" means the case is only in the offline tests. For the 502 cases I started the server with a wrong Gemini key. Real requests and responses are in [live-test-logs](live-test-logs/).

## Limits

- **RAM:** in 01 and 02 everything is gone when the server restarts.
- **IDs are not a login:** anyone who knows a conversation ID can read or continue it. This is only for one person on their own computer.
- **Two messages at once:** if the same chat gets two questions at the same time, both are answered from the same old history.
- **Lost connection:** if the connection drops after the server saved the answer, the page shows an error, and sending again repeats the question.
- **Long chats:** the full history is sent every time, so it gets slower and costs more, and one day it will not fit.
