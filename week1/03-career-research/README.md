# Assignment 03 - AI Career Research Assistant

An Express API with a LangChain agent (`createAgent()`) that searches the web with Tavily for current job requirements. It compares them with the student's skills and gives gaps, a roadmap, projects and source links.

## Setup and run

Run `npm install` once from the `week1` folder, not from inside this folder. The six assignments are npm workspaces and they all use the shared package in `week1/shared`, so the install at the top level links it.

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

These are the exact payloads from my live run ([../live-test-logs/03-career-research.md](../live-test-logs/03-career-research.md)).

```bash
# 1. Frontend role with React skills
curl -s -X POST http://localhost:3003/career/analyze \
  -H "Content-Type: application/json" \
  -d '{"targetRole":"Frontend Developer","currentSkills":["HTML","CSS","JavaScript","React"],"experienceLevel":"Fresher","location":"India"}'

# 2. Backend role with Node.js skills
curl -s -X POST http://localhost:3003/career/analyze \
  -H "Content-Type: application/json" \
  -d '{"targetRole":"Backend Developer","currentSkills":["JavaScript","Node.js","Express","MongoDB"],"experienceLevel":"Fresher","location":"India"}'

# 3. AI Engineer with empty skills array
curl -s -X POST http://localhost:3003/career/analyze \
  -H "Content-Type: application/json" \
  -d '{"targetRole":"AI Engineer","currentSkills":[],"experienceLevel":"Fresher","location":"India"}'

# 4. Different target location + Bonus weeksAvailable
curl -s -X POST http://localhost:3003/career/analyze \
  -H "Content-Type: application/json" \
  -d '{"targetRole":"Backend Developer","currentSkills":["Python","SQL"],"experienceLevel":"Junior","location":"Germany","weeksAvailable":6}'

# 5. Missing targetRole (expect HTTP 400)
curl -s -X POST http://localhost:3003/career/analyze \
  -H "Content-Type: application/json" \
  -d '{"currentSkills":["JavaScript"],"experienceLevel":"Fresher","location":"India"}'

# 6. Search failure: Tavily key is invalid
curl -s -X POST http://localhost:3003/career/analyze \
  -H "Content-Type: application/json" \
  -d '{"targetRole":"Frontend Developer","currentSkills":["HTML","CSS","JavaScript","React"],"experienceLevel":"Fresher","location":"India"}'
```

## What I checked in the answers

- The agent must not state a salary or any other number unless it appears in a Tavily result, and it names the source. If the results have no salary data it says so.
- Sources are printed one URL per line as plain text.
- Every Tavily call is logged in the server terminal with the full list of URLs it returned (`url:` lines), under a `----- request N: ... -----` header for that request. A request that fails validation (request 5) shows the header and no tool lines.
- Request 4 uses the bonus `weeksAvailable` field (6 weeks, so the roadmap has 6 weeks).
- Search failure demo: I ran the same server once with an invalid `TAVILY_API_KEY` (set only for that run, through the environment). The `Sources` section then says the search failed and no URLs were retrieved. The agent does not make up any source. This is request 6 in the log and in the screenshots.

## Tool logs

Every Tavily call and a short preview of its result are printed in the server terminal as `[03-career-research][TOOL CALL]` and `[TOOL RESULT]`. The client only gets the final answer text.

## Screenshots and logs

These are real Terminal captures: the curl requests with the full JSON responses, and the server terminal output for each request. The responses in the screenshots come from a second run, so the wording is a little different from the saved log, but the requests are the same. Full text of the first run: [../live-test-logs/03-career-research.md](../live-test-logs/03-career-research.md).

![03-requests-1-2](../screenshots/03-requests-1-2.png)

![03-requests-3-4](../screenshots/03-requests-3-4.png)

![03-request-5](../screenshots/03-request-5.png)

![03-request-6](../screenshots/03-request-6.png)

![03-tool-logs-requests-1-3](../screenshots/03-tool-logs-requests-1-3.png)

![03-tool-logs-requests-4-5](../screenshots/03-tool-logs-requests-4-5.png)

![03-tool-logs-request-6](../screenshots/03-tool-logs-request-6.png)

## Demo

--video--
