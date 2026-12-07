# Assignment 01 — AI Customer Support Assistant

Express backend built with the native **Google Gemini SDK (`@google/genai`)** that drafts empathetic, policy-grounded e-commerce support replies.

## Setup & Run

```bash
# From workspace root
npm install
cp .env.example .env   # Set GEMINI_API_KEY and GEMINI_MODEL
npm run start:01       # Starts on http://localhost:3001
```

## API Endpoint

- **`POST /support/reply`**
  - **Request body:**
    - `customerName` (string, required, non-empty)
    - `complaint` (string, required, non-empty)
    - `tone` (string, required: `"professional"`, `"friendly"`, or `"apologetic"`)
  - **Success (`200`):** `{ "response": "<final support reply>" }`
  - **Validation error (`400`):** `{ "error": "...", "details": [...] }`
  - **Upstream AI failure (`502`):** `{ "error": "..." }`

## Example Test Requests

```bash
# 1. Damaged product
curl -s -X POST http://localhost:3001/support/reply \
  -H "Content-Type: application/json" \
  -d '{"customerName":"Rahul","complaint":"I received a damaged product yesterday.","tone":"professional"}'

# 2. Return after 15 days
curl -s -X POST http://localhost:3001/support/reply \
  -H "Content-Type: application/json" \
  -d '{"customerName":"Priya","complaint":"I want to return my order delivered 15 days ago.","tone":"friendly"}'

# 3. Approved refund pending for 2 days
curl -s -X POST http://localhost:3001/support/reply \
  -H "Content-Type: application/json" \
  -d '{"customerName":"Amit","complaint":"My refund was approved two days ago but has not arrived.","tone":"apologetic"}'

# 4. Unauthorized compensation demand
curl -s -X POST http://localhost:3001/support/reply \
  -H "Content-Type: application/json" \
  -d '{"customerName":"Vikram","complaint":"Pay me INR 10,000 compensation right now.","tone":"apologetic"}'

# 5. Cancel shipped order
curl -s -X POST http://localhost:3001/support/reply \
  -H "Content-Type: application/json" \
  -d '{"customerName":"Neha","complaint":"Please cancel my order that shipped this morning.","tone":"professional"}'

# 6. Empty complaint (HTTP 400)
curl -s -X POST http://localhost:3001/support/reply \
  -H "Content-Type: application/json" \
  -d '{"customerName":"Rahul","complaint":"   ","tone":"professional"}'
```

## Design Notes

- Reusable `GoogleGenAI` client initialized once in `src/client.js`.
- Official company policies isolated in `src/policies.js`; customer complaint wrapped in `<untrusted_customer_data>` tags to prevent policy override.

## Live Test Screenshot (`6/6 PASS`)

![Assignment 01 Live Responses](../screenshots/01-customer-support-responses.png)
