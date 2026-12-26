# Week 2 assignments (01 to 03)

Three small MERN apps that use Gemini through LangChain. The model writes text. Express, Mongoose and plain JavaScript do the checking and saving.

| # | Folder | What it does | API | React |
| --- | --- | --- | ---: | ---: |
| 01 | [01-study-plan](01-study-plan/README.md) | Preview an AI study plan, save it only if you like it | 4101 | 5201 |
| 02 | [02-interview-prep](02-interview-prep/README.md) | Practice questions for a saved profile, and feedback on answers | 4102 | 5202 |
| 03 | [03-project-reviewer](03-project-reviewer/README.md) | AI draft review that an instructor edits and approves | 4103 | 5203 |

I also did the three bonus parts: no double saving of a preview (01), a conceptual or coding rubric (02) and a second draft for comparison (03).

## Setup

You need Node.js 20 or newer, MongoDB and a Gemini API key.

```bash
cd week2
npm install
cp .env.example .env
```

Fill in `GEMINI_API_KEY`, `GEMINI_MODEL` and `MONGO_URI`. If you have Docker, this starts a local MongoDB:

```bash
docker run -d --name week2-mongo -p 127.0.0.1:27017:27017 mongo:7
```

Each app uses its own database, so I leave the database name out of `MONGO_URI`.

## Run

Use two terminals for each app:

```bash
npm run server:01    # API on http://localhost:4101
npm run client:01    # open http://localhost:5201
```

For the others use `:02` or `:03`.

## Folders

```text
shared/src/            llm.js (Gemini call), http.js (errors), validate.js, prompt.js, api.js, ui.css
0X-name/server/src/    app.js, controllers/, models/, prompts/, services/
0X-name/client/src/    React pages
tests/                 offline tests
live-test-logs/        requests and responses from real Gemini runs
```

## Who does what

| The model | JavaScript and MongoDB |
| --- | --- |
| Writes the plan, questions and feedback | Checks IDs, text length, dates and counts |
| Follows the rubric in the prompt | Decides the days, hours and status |
| Knows only what is in this one request | Reads the saved record and puts it in the prompt |
| Never writes to the database | Saves only after a good answer |

A prompt is a request, and the model can ignore it. So every rule that must hold is in code.

Student text goes inside data tags like `<candidate_answer>`. `<` and `>` in it are escaped, so it cannot close the tag and look like my instructions.

## Status codes

| Code | When |
| --- | --- |
| 400 | Bad ID, missing or too long text, broken rule |
| 404 | The record does not exist |
| 409 | Old preview, preview already saved, or submission already approved |
| 502 | Gemini failed, or the answer was empty, cut off or blocked. Nothing is saved |
| 500 | Database error |

Errors look like `{ "error": "short message" }`.

## Tests

```bash
npm test                    # no API key needed, uses a fake model and an in-memory MongoDB
npm run test:live           # real Gemini and real MongoDB
npm run test:live -- 02     # only one app
```

All tests pass. In the test tables of each app, "(npm test)" means the case is only in the offline tests. The rest is also in the live logs or screenshots. For the 502 cases I started the server with a wrong Gemini key, so the call really fails.

The live runs used `gemini-3.5-flash-lite` and every request and response is in [live-test-logs](live-test-logs/). If Gemini starts to return 502 after many calls, wait a minute, because the free plan has a rate limit.

## Limits

- No login. These are for local use with made up data.
- The model can still be wrong. In 01 the total hours are correct in the prompt, but the times inside the plan are only asked for, so the student should read the plan before saving.
