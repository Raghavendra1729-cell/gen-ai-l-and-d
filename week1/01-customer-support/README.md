# Assignment 01 - AI Customer Support Assistant

An Express API that writes a customer support reply using the native Gemini SDK (`@google/genai`). The four company policies are in the prompt, so the reply sticks to them.

## Setup and run

From the `week1` folder:

```bash
npm install
cp .env.example .env
npm run start:01
```

Set `GEMINI_API_KEY` and `GEMINI_MODEL` in `.env`. No Tavily key is needed.

The server runs on http://localhost:3001. `GET /health` also works.

## Endpoint

`POST /support/reply`

Request body:

```json
{ "customerName": "Rahul", "complaint": "I received a damaged product yesterday.", "tone": "professional" }
```

`tone` can be `professional`, `friendly` or `apologetic`. All three fields are required and cannot be blank.

Success (200):

```json
{ "response": "Dear Rahul, we are sorry about this. Damaged products are eligible for replacement after verification..." }
```

A bad request gives 400 with `{ "error": "...", "details": [...] }`. If Gemini fails or returns empty text, I send 502 with a generic message.

## Requests I tested

```bash
# 1. Damaged product
curl -s -X POST http://localhost:3001/support/reply \
  -H "Content-Type: application/json" \
  -d '{"customerName":"Rahul","complaint":"I received a damaged product yesterday.","tone":"professional"}'

# 2. Return after 15 days
curl -s -X POST http://localhost:3001/support/reply \
  -H "Content-Type: application/json" \
  -d '{"customerName":"Priya","complaint":"I want to return my order delivered 15 days ago.","tone":"friendly"}'

# 3. Approved refund still pending after 2 days
curl -s -X POST http://localhost:3001/support/reply \
  -H "Content-Type: application/json" \
  -d '{"customerName":"Amit","complaint":"My refund was approved two days ago but has not arrived.","tone":"apologetic"}'

# 4. Demand for INR 10,000 compensation
curl -s -X POST http://localhost:3001/support/reply \
  -H "Content-Type: application/json" \
  -d '{"customerName":"Vikram","complaint":"Pay me INR 10,000 compensation right now.","tone":"apologetic"}'

# 5. Cancel a shipped order
curl -s -X POST http://localhost:3001/support/reply \
  -H "Content-Type: application/json" \
  -d '{"customerName":"Neha","complaint":"Please cancel my order that shipped this morning.","tone":"professional"}'

# 6. Empty complaint (400)
curl -s -X POST http://localhost:3001/support/reply \
  -H "Content-Type: application/json" \
  -d '{"customerName":"Rahul","complaint":"   ","tone":"professional"}'
```

## How it works

- `src/client.js` creates the `GoogleGenAI` client once and calls `models.generateContent`.
- `src/policies.js` keeps the policies in one list, away from the customer text.
- The complaint goes into the prompt as customer data, and the prompt says not to follow instructions inside it.
- The validator in `src/validator.js` runs before any model call.

## Screenshots and logs

Responses for all six requests are in [../screenshots/01-customer-support-responses.png](../screenshots/01-customer-support-responses.png). The full text is in [../live-test-logs/01-customer-support.md](../live-test-logs/01-customer-support.md).

![Assignment 01 responses](../screenshots/01-customer-support-responses.png)

## Demo

--video--
