# Assignment 03 — AI Career Research Assistant

Search-enabled LangChain agent (`createAgent()` + `ChatGoogle` + `TavilySearch`) that researches live job market requirements and creates a grounded preparation roadmap.

## Setup & Run

```bash
# From workspace root
npm install
cp .env.example .env   # Set GEMINI_API_KEY, GEMINI_MODEL, and TAVILY_API_KEY
npm run start:03       # Starts on http://localhost:3003
```

## API Endpoint

- **`POST /career/analyze`**
  - **Request body:**
    - `targetRole` (string, required)
    - `currentSkills` (array of strings, required; empty array `[]` allowed for beginners)
    - `experienceLevel` (string, required)
    - `location` (string, required)
    - `weeksAvailable` (integer 1–52, optional **Bonus**; defaults to 4 weeks)
  - **Success (`200`):** `{ "response": "<6-section roadmap with actual Tavily source URLs>" }`
  - **Validation error (`400`)** / **Upstream error (`502`)**

## Example Test Requests

```bash
# 1. Backend Developer (India)
curl -s -X POST http://localhost:3003/career/analyze \
  -H "Content-Type: application/json" \
  -d '{"targetRole":"Backend Developer","currentSkills":["JavaScript","Node.js","Express","MongoDB"],"experienceLevel":"Fresher","location":"India"}'

# 2. Frontend Developer (React)
curl -s -X POST http://localhost:3003/career/analyze \
  -H "Content-Type: application/json" \
  -d '{"targetRole":"Frontend Developer","currentSkills":["HTML","CSS","React"],"experienceLevel":"Fresher","location":"India"}'

# 3. AI Engineer (empty skills beginner)
curl -s -X POST http://localhost:3003/career/analyze \
  -H "Content-Type: application/json" \
  -d '{"targetRole":"AI Engineer","currentSkills":[],"experienceLevel":"Fresher","location":"India"}'

# 4. Different location + Bonus weeksAvailable
curl -s -X POST http://localhost:3003/career/analyze \
  -H "Content-Type: application/json" \
  -d '{"targetRole":"Backend Developer","currentSkills":["Python","SQL"],"experienceLevel":"Junior","location":"Germany","weeksAvailable":6}'

# 5. Missing targetRole (HTTP 400)
curl -s -X POST http://localhost:3003/career/analyze \
  -H "Content-Type: application/json" \
  -d '{"currentSkills":["JavaScript"],"experienceLevel":"Fresher","location":"India"}'
```

## Tool Logging

Every Tavily search call and result preview is logged to the server terminal (`[03-career-research][TOOL CALL]` / `[TOOL RESULT]`), while only the final AI assistant message text is returned to HTTP clients.

## Live Test Screenshots & Tool Logs (`5/5 PASS`)

![Assignment 03 Live Responses](../screenshots/03-career-research-responses.png)

![Assignment 03 Agent Tool Logs](../screenshots/03-career-research-tool-logs.png)
