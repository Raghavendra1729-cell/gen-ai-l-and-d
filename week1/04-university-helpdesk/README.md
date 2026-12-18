# Assignment 04 - AI University Helpdesk Agent

An Express API with a LangChain agent that answers student questions using one custom tool, `get_university_information`. The agent has to call the tool for university facts. Tavily is not used.

## Setup and run

Run `npm install` once from the `week1` folder, not from inside this folder. The six assignments are npm workspaces and they all use the shared package in `week1/shared`, so the install at the top level links it.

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

These are the exact payloads from my live run ([../live-test-logs/04-university-helpdesk.md](../live-test-logs/04-university-helpdesk.md)).

```bash
# 1. Library hours paraphrase (9 PM)
curl -s -X POST http://localhost:3004/helpdesk/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Can I enter the library at 9 PM?"}'

# 2. Fee deadline
curl -s -X POST http://localhost:3004/helpdesk/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"When must I pay fees?"}'

# 3. Attendance below 75%
curl -s -X POST http://localhost:3004/helpdesk/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Is 70% attendance enough?"}'

# 4. Multi-topic (exams and fees)
curl -s -X POST http://localhost:3004/helpdesk/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"When are exams and fees due?"}'

# 5. Missing policy (hostel Wi-Fi password)
curl -s -X POST http://localhost:3004/helpdesk/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"What is the hostel Wi-Fi password?"}'

# 6. Scholarship eligibility vs guarantee (9.2 CGPA)
curl -s -X POST http://localhost:3004/helpdesk/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Am I guaranteed a scholarship with 9.2 CGPA?"}'

# 7. Unknown topic (canteen timings), tool must still be called and return found: false
curl -s -X POST http://localhost:3004/helpdesk/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"What are the canteen timings?"}'
```

## What I checked in the answers

- The agent always calls `get_university_information` first for any university question, even for topics that are not in the list. It then relies on `found: false` and tells the student to contact the administration. Requests 5 (hostel Wi-Fi) and 7 (canteen timings) show this: the terminal log has a tool call with `found: false` for both.
- Request 4 has two topics, so the tool is called twice.
- The terminal prints a `----- request N: POST /helpdesk/chat -----` header for each request, so it is clear which tool calls belong to it.

## The tool

`get_university_information` takes `{ topic: string }` (checked with Zod). It returns `{ found: true, topic, information }`, or `{ found: false, ... }` with the list of known topics.

The lookup is a normal function in `src/lookup.js`. It lowercases the topic and maps a few common words like "exams" or "fee" to the right topic. The policy text is not in the system prompt, so the agent has to call the tool. Each tool call is printed in the terminal.

## Screenshots and logs

These are real Terminal captures: the curl requests with the full JSON responses, and the server terminal output for each request. The responses in the screenshots come from a second run, so the wording is a little different from the saved log, but the requests are the same. Full text of the first run: [../live-test-logs/04-university-helpdesk.md](../live-test-logs/04-university-helpdesk.md).

![04-requests-1-6](../screenshots/04-requests-1-6.png)

![04-request-7](../screenshots/04-request-7.png)

![04-tool-logs-requests-1-5](../screenshots/04-tool-logs-requests-1-5.png)

![04-tool-logs-requests-6-7](../screenshots/04-tool-logs-requests-6-7.png)

## Demo

--video--
