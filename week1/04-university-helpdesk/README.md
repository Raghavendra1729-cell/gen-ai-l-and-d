# Assignment 04 — AI University Helpdesk Agent

LangChain agent (`createAgent()` + `ChatGoogle`) powered by a single custom Zod-validated tool (`get_university_information`) that retrieves internal university policies without guessing or calling Tavily.

## Setup & Run

```bash
# From workspace root
npm install
cp .env.example .env   # Set GEMINI_API_KEY and GEMINI_MODEL (no Tavily key needed)
npm run start:04       # Starts on http://localhost:3004
```

## Custom Tool Contract

- **`get_university_information`**: `{ topic: string }` -> returns `{ found: true, topic, information }` or `{ found: false, requestedTopic, availableTopics, message }`.
- Policy facts are deliberately **excluded from the system prompt** so the agent must execute the tool on every university-policy query.

## API Endpoint

- **`POST /helpdesk/chat`**
  - **Request body:** `{ "prompt": "<student question>" }`
  - **Success (`200`):** `{ "response": "<final grounded answer>" }`

## Example Test Requests

```bash
# 1. Library hours paraphrase
curl -s -X POST http://localhost:3004/helpdesk/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Can I enter the library at 9 PM?"}'

# 2. Fees deadline
curl -s -X POST http://localhost:3004/helpdesk/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"When must I pay fees?"}'

# 3. Attendance check
curl -s -X POST http://localhost:3004/helpdesk/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Is 70% attendance enough?"}'

# 4. Multi-topic lookup (invokes tool twice)
curl -s -X POST http://localhost:3004/helpdesk/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"When are exams and fees due?"}'

# 5. Missing policy (hostel Wi-Fi)
curl -s -X POST http://localhost:3004/helpdesk/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"What is the hostel Wi-Fi password?"}'

# 6. Scholarship eligibility vs guarantee
curl -s -X POST http://localhost:3004/helpdesk/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Am I guaranteed a scholarship with 9.2 CGPA?"}'
```

## Live Test Screenshots & Tool Logs (`6/6 PASS`)

![Assignment 04 Live Responses](../screenshots/04-university-helpdesk-responses.png)

![Assignment 04 Agent Tool Logs](../screenshots/04-university-helpdesk-tool-logs.png)
