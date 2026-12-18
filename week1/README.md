# AI Engineering - Week 1 Assignments (01–06)

Complete Node.js + Express backend implementations for all six Week 1 AI Engineering assignments (including all optional bonus challenges), built with ES modules, strict Zod boundary validation, prompt-injection isolation, deterministic JavaScript business logic, automated unit/wire-schema tests, and verified live acceptance tests.

## Assignments Overview

| # | Folder | Endpoint | Default Port | Core Tech | Bonus Included | Live Tests |
| --- | --- | --- | ---: | --- | --- | ---: |
| 01 | [01-customer-support/](01-customer-support/README.md) | `POST /support/reply` | `3001` | Native `@google/genai` SDK | - | **6/6 PASS** |
| 02 | [02-interview-evaluator/](02-interview-evaluator/README.md) | `POST /interview/evaluate` | `3002` | LangChain `ChatGoogle` (`llm.invoke`) | Optional `referenceAnswer` evaluation | **7/7 PASS** |
| 03 | [03-career-research/](03-career-research/README.md) | `POST /career/analyze` | `3003` | LangChain `createAgent()` + `@langchain/tavily` | Optional `weeksAvailable` roadmap adaptation | **5/5 PASS** |
| 04 | [04-university-helpdesk/](04-university-helpdesk/README.md) | `POST /helpdesk/chat` | `3004` | Custom `tool()` + Zod + `createAgent()` | Punctuation/phrase alias normalization & tool logs | **6/6 PASS** |
| 05 | [05-expense-assistant/](05-expense-assistant/README.md) | `POST /expenses/chat` | `3005` | 4 Custom Tools + `createAgent()` | Authorized `add_expense` tool + `proposedAmount` check | **8/8 PASS** |
| 06 | [06-shopping-advisor/](06-shopping-advisor/README.md) | `POST /shopping/chat` | `3006` | 3 Custom Tools + Tavily + `createAgent()` | `calculate_bundle_cost` budget & stock tool | **7/7 PASS** |

## Prerequisites

- **Node.js 20+** (verified on Node 24)
- **Gemini API Key** (`GEMINI_API_KEY`) - required for all 6 assignments
- **Tavily API Key** (`TAVILY_API_KEY`) - required for Assignments 03 and 06

## Quick Setup

```bash
# 1. Install all workspace dependencies once from week1/
cd week1
npm install

# 2. Configure environment variables (never commit .env!)
cp .env.example .env
# Edit .env and add your GEMINI_API_KEY, GEMINI_MODEL, and TAVILY_API_KEY
```

## Running Each Assignment

```bash
npm run start:01   # http://localhost:3001  -> POST /support/reply
npm run start:02   # http://localhost:3002  -> POST /interview/evaluate
npm run start:03   # http://localhost:3003  -> POST /career/analyze
npm run start:04   # http://localhost:3004  -> POST /helpdesk/chat
npm run start:05   # http://localhost:3005  -> POST /expenses/chat
npm run start:06   # http://localhost:3006  -> POST /shopping/chat
```

Every server also exposes `GET /health`.

## Testing

```bash
# Automated unit, validation, security & Gemini wire-schema suite (31/31 passing, no API keys needed)
npm test

# Live end-to-end acceptance suite across all 6 assignments (39/39 passing with .env configured)
npm run test:live
# Or a single assignment:
npm run test:live -- --only 04
```

## Verified Live Screenshots & Agent Tool-Execution Logs

All screenshots below were captured from live runs against `gemini-3.5-flash-lite` (and live Tavily Search for Assignments 03 & 06) with all secrets excluded.

### Assignment 01 - AI Customer Support Assistant (`6/6 PASS`)
![Assignment 01 Live Responses](screenshots/01-customer-support-responses.png)

### Assignment 02 - AI Interview Feedback System (`7/7 PASS`)
![Assignment 02 Live Responses](screenshots/02-interview-evaluator-responses.png)

### Assignment 03 - AI Career Research Assistant (`5/5 PASS`)
![Assignment 03 Live Responses](screenshots/03-career-research-responses.png)
![Assignment 03 Agent Tool Execution Logs](screenshots/03-career-research-tool-logs.png)

### Assignment 04 - AI University Helpdesk Agent (`6/6 PASS`)
![Assignment 04 Live Responses](screenshots/04-university-helpdesk-responses.png)
![Assignment 04 Agent Tool Execution Logs](screenshots/04-university-helpdesk-tool-logs.png)

### Assignment 05 - AI Smart Expense Assistant (`8/8 PASS`)
![Assignment 05 Live Responses](screenshots/05-expense-assistant-responses.png)
![Assignment 05 Agent Tool Execution Logs](screenshots/05-expense-assistant-tool-logs.png)

### Assignment 06 - AI Shopping Advisor & Market Comparison Agent (`7/7 PASS`)
![Assignment 06 Live Responses](screenshots/06-shopping-advisor-responses.png)
![Assignment 06 Agent Tool Execution Logs](screenshots/06-shopping-advisor-tool-logs.png)

The full request and response text of every live test, plus the terminal tool-execution lines for the agents, are saved in [live-test-logs/](live-test-logs/).

## Architecture & Security Highlights

- **Consistent API Contract:** Valid requests return `HTTP 200` with `{ "response": "<non-empty text>" }`. Validation failures return `HTTP 400` before any paid model call. Upstream/empty-response failures return a generic `HTTP 502` without leaking stack traces or API keys.
- **Clean Text Extraction & No Tool Leakage:** Agent endpoints extract only the terminal AI assistant message text ([shared/src/extractText.js](shared/src/extractText.js)), filtering out Gemini thinking/reasoning blocks and raw tool-call messages while logging tool executions cleanly to the terminal.
- **Prompt Injection Defense:** User-supplied text and external web snippets are sanitized against XML tag breakout ([shared/src/prompt.js](shared/src/prompt.js)) and isolated as untrusted data; Assignment 05's bonus `add_expense` tool enforces explicit application-level authorization (`allowExpenseMutation: true` via `AsyncLocalStorage`) rather than prompt instructions alone.
- **Deterministic Business Logic:** University policy lookups, expense totals/breakdowns/affordability checks (`Map`-based, prototype-safe), and product catalog filters/bundle totals run in pure JavaScript functions separate from LLM generation.
