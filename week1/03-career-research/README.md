# Assignment 03 - AI Career Research Assistant

An Express API with a LangChain agent (`createAgent()`) that searches the web with Tavily for current job requirements. It compares them with the student's skills and gives gaps, a roadmap, projects and source links.

## Setup and run

From the `week1` folder:

```bash
npm install
cp .env.example .env
npm run start:03
```

Set `GEMINI_API_KEY` and `GEMINI_MODEL` in `.env`. Also set `TAVILY_API_KEY`.

The server runs on http://localhost:3003. `GET /health` also works.

## Endpoint

`POST /career/analyze`

Request body:

```json
{
  "targetRole": "Backend Developer",
  "currentSkills": ["JavaScript", "Node.js", "Express", "MongoDB"],
  "experienceLevel": "Fresher",
  "location": "India"
}
```

`currentSkills` must be an array of strings. An empty array is fine. `weeksAvailable` (1 to 52) is optional and changes the length of the roadmap. It is 4 by default.

Success (200): one `response` string with market requirements, strengths, skill gaps, the roadmap, project ideas and the source URLs Tavily returned. If the search fails, the answer says so.

```json
{ "response": "1. Current market requirements ..." }
```

Invalid input gives 400 and an upstream failure gives 502.

## Requests I tested

```bash
# 1. Backend developer, India
curl -s -X POST http://localhost:3003/career/analyze \
  -H "Content-Type: application/json" \
  -d '{"targetRole":"Backend Developer","currentSkills":["JavaScript","Node.js","Express","MongoDB"],"experienceLevel":"Fresher","location":"India"}'

# 2. Frontend developer with React
curl -s -X POST http://localhost:3003/career/analyze \
  -H "Content-Type: application/json" \
  -d '{"targetRole":"Frontend Developer","currentSkills":["HTML","CSS","React"],"experienceLevel":"Fresher","location":"India"}'

# 3. AI engineer with no skills yet
curl -s -X POST http://localhost:3003/career/analyze \
  -H "Content-Type: application/json" \
  -d '{"targetRole":"AI Engineer","currentSkills":[],"experienceLevel":"Fresher","location":"India"}'

# 4. Different location and weeksAvailable (bonus)
curl -s -X POST http://localhost:3003/career/analyze \
  -H "Content-Type: application/json" \
  -d '{"targetRole":"Backend Developer","currentSkills":["Python","SQL"],"experienceLevel":"Junior","location":"Germany","weeksAvailable":6}'

# 5. Missing targetRole (400)
curl -s -X POST http://localhost:3003/career/analyze \
  -H "Content-Type: application/json" \
  -d '{"currentSkills":["JavaScript"],"experienceLevel":"Fresher","location":"India"}'
```

## Tool logs

Every Tavily call and a short preview of its result are printed in the server terminal as `[03-career-research][TOOL CALL]` and `[TOOL RESULT]`. The client only gets the final answer text.

## Screenshots and logs

Responses: [../screenshots/03-career-research-responses.png](../screenshots/03-career-research-responses.png). Terminal tool logs: [../screenshots/03-career-research-tool-logs.png](../screenshots/03-career-research-tool-logs.png). Full text: [../live-test-logs/03-career-research.md](../live-test-logs/03-career-research.md).

![Assignment 03 responses](../screenshots/03-career-research-responses.png)

![Assignment 03 tool logs](../screenshots/03-career-research-tool-logs.png)

## Demo

--video--
