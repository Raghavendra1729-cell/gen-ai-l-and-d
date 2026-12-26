# Week 1 assignments (01 to 06)

These are my six Week 1 assignments. Each one is a small Express backend that calls Gemini in a different way. I also did the optional bonus parts.

| # | Folder | Endpoint | Port | What it uses |
| --- | --- | --- | ---: | --- |
| 01 | [01-customer-support](01-customer-support/README.md) | `POST /support/reply` | 3001 | Gemini SDK (`@google/genai`) |
| 02 | [02-interview-evaluator](02-interview-evaluator/README.md) | `POST /interview/evaluate` | 3002 | LangChain `ChatGoogle` with `llm.invoke()` |
| 03 | [03-career-research](03-career-research/README.md) | `POST /career/analyze` | 3003 | LangChain agent with Tavily search |
| 04 | [04-university-helpdesk](04-university-helpdesk/README.md) | `POST /helpdesk/chat` | 3004 | Agent with one custom tool |
| 05 | [05-expense-assistant](05-expense-assistant/README.md) | `POST /expenses/chat` | 3005 | Agent with four custom tools |
| 06 | [06-shopping-advisor](06-shopping-advisor/README.md) | `POST /shopping/chat` | 3006 | Agent with custom tools and Tavily |

Bonus parts I did: a reference answer in 02, `weeksAvailable` in 03, an `add_expense` tool in 05 and a `calculate_bundle_cost` tool in 06.

## Setup

You need Node.js 20 or newer, a Gemini API key, and a Tavily API key (only for 03 and 06).

```bash
cd week1
npm install
cp .env.example .env
```

Then open `.env` and fill in `GEMINI_API_KEY`, `GEMINI_MODEL` and `TAVILY_API_KEY`. The `.env` file is in `.gitignore`, so the keys are not committed. `PORT` is optional.

## Run

```bash
npm run start:01   # http://localhost:3001
npm run start:02   # http://localhost:3002
npm run start:03   # http://localhost:3003
npm run start:04   # http://localhost:3004
npm run start:05   # http://localhost:3005
npm run start:06   # http://localhost:3006
```

Every server also has `GET /health`.

## How the APIs behave

- A good request returns 200 and `{ "response": "..." }`.
- A bad request returns 400. I check the fields with Zod before calling the model, so a bad request never uses the API.
- If Gemini or Tavily fails, or the answer is empty, the server returns 502 with a short message.
- The agents only return the last AI message. Tool calls and tool results are not sent to the client, they are only printed in the terminal.
- Business logic like totals, filters and lookups is plain JavaScript in each assignment's `src` folder. The model does not do the maths.
- User text and search results are put inside data tags in the prompt, and the prompt tells the model not to follow instructions inside them.

The code shared by all six (env loading, Express setup, text extraction) is in `shared/src`.

## Testing

Offline tests. These need no API keys:

```bash
npm test
```

They check validation, the lookup and calculation functions, the tool schemas and the HTTP routes with a fake model. All of them pass.

Live tests. These call the real Gemini and Tavily APIs, so they need a filled `.env`:

```bash
npm run test:live
npm run test:live -- --only 04
```

I ran the live tests against `gemini-3.5-flash-lite`. The request and response text for every case is saved in [live-test-logs](live-test-logs/).

## Screenshots

Responses and terminal tool logs from the live runs are in [screenshots](screenshots/). No keys are shown in them.

01 responses:

![01-request-6](screenshots/01-request-6.png)

![01-requests-1-5](screenshots/01-requests-1-5.png)

02 responses:

![02-requests-1-4](screenshots/02-requests-1-4.png)

![02-requests-5-7](screenshots/02-requests-5-7.png)

03 responses and tool logs:

![03-request-5](screenshots/03-request-5.png)

![03-request-6](screenshots/03-request-6.png)

![03-requests-1-2](screenshots/03-requests-1-2.png)

![03-requests-3-4](screenshots/03-requests-3-4.png)

![03-tool-logs-request-6](screenshots/03-tool-logs-request-6.png)

![03-tool-logs-requests-1-3](screenshots/03-tool-logs-requests-1-3.png)

![03-tool-logs-requests-4-5](screenshots/03-tool-logs-requests-4-5.png)

04 responses and tool logs:

![04-request-7](screenshots/04-request-7.png)

![04-requests-1-6](screenshots/04-requests-1-6.png)

![04-tool-logs-requests-1-5](screenshots/04-tool-logs-requests-1-5.png)

![04-tool-logs-requests-6-7](screenshots/04-tool-logs-requests-6-7.png)

05 responses and tool logs:

![05-requests-1-5](screenshots/05-requests-1-5.png)

![05-requests-6-8](screenshots/05-requests-6-8.png)

![05-tool-logs-requests-1-3](screenshots/05-tool-logs-requests-1-3.png)

![05-tool-logs-requests-4-6](screenshots/05-tool-logs-requests-4-6.png)

![05-tool-logs-requests-7-8](screenshots/05-tool-logs-requests-7-8.png)

06 responses and tool logs:

![06-requests-1-5](screenshots/06-requests-1-5.png)

![06-requests-6-7](screenshots/06-requests-6-7.png)

![06-tool-logs-request-5](screenshots/06-tool-logs-request-5.png)

![06-tool-logs-request-6](screenshots/06-tool-logs-request-6.png)

![06-tool-logs-request-7](screenshots/06-tool-logs-request-7.png)

![06-tool-logs-requests-1-4](screenshots/06-tool-logs-requests-1-4.png)
