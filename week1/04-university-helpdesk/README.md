# Assignment 04 - AI University Helpdesk Agent

An Express API with a LangChain agent that answers student questions using one custom tool, `get_university_information`. The agent has to call the tool for university facts. Tavily is not used.

## Setup and run

From the `week1` folder:

```bash
npm install
cp .env.example .env
npm run start:04
```

Set `GEMINI_API_KEY` and `GEMINI_MODEL` in `.env`. No Tavily key is needed.

The server runs on http://localhost:3004. `GET /health` also works.

## Endpoint

`POST /helpdesk/chat`

Request body:

```json
{ "prompt": "What happens if my attendance is 70%?" }
```

Success (200):

```json
{ "response": "The university requires at least 75% attendance. Your 70% is below that..." }
```

A blank or missing prompt gives 400 and an upstream failure gives 502.

## Requests I tested

```bash
# 1. Library at 9 PM
curl -s -X POST http://localhost:3004/helpdesk/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Can I enter the library at 9 PM?"}'

# 2. Fee deadline
curl -s -X POST http://localhost:3004/helpdesk/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"When must I pay fees?"}'

# 3. Attendance
curl -s -X POST http://localhost:3004/helpdesk/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Is 70% attendance enough?"}'

# 4. Two topics in one question
curl -s -X POST http://localhost:3004/helpdesk/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"When are exams and fees due?"}'

# 5. Information that does not exist
curl -s -X POST http://localhost:3004/helpdesk/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"What is the hostel Wi-Fi password?"}'

# 6. Scholarship, eligible but not guaranteed
curl -s -X POST http://localhost:3004/helpdesk/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Am I guaranteed a scholarship with 9.2 CGPA?"}'
```

## The tool

`get_university_information` takes `{ topic: string }` (checked with Zod). It returns `{ found: true, topic, information }`, or `{ found: false, ... }` with the list of known topics.

The lookup is a normal function in `src/lookup.js`. It lowercases the topic and maps a few common words like "exams" or "fee" to the right topic. The policy text is not in the system prompt, so the agent has to call the tool. Each tool call is printed in the terminal.

## Screenshots and logs

Responses: [../screenshots/04-university-helpdesk-responses.png](../screenshots/04-university-helpdesk-responses.png). Terminal tool logs: [../screenshots/04-university-helpdesk-tool-logs.png](../screenshots/04-university-helpdesk-tool-logs.png). Full text: [../live-test-logs/04-university-helpdesk.md](../live-test-logs/04-university-helpdesk.md).

![Assignment 04 responses](../screenshots/04-university-helpdesk-responses.png)

![Assignment 04 tool logs](../screenshots/04-university-helpdesk-tool-logs.png)

## Demo

--video--
