# Assignment 05 - AI Smart Expense Assistant

An Express API with one LangChain agent and four expense tools. All the maths (totals, category sums, remaining budget) is done in JavaScript, not by the model. Amounts are in INR. The data is the starter list from the assignment with a budget of 20000.

## Setup and run

Run `npm install` once from the `week1` folder, not from inside this folder. The six assignments are npm workspaces and they all use the shared package in `week1/shared`, so the install at the top level links it.

From the `week1` folder:

```bash
npm install
cp .env.example .env
npm run start:05
```

Set `GEMINI_API_KEY` and `GEMINI_MODEL` in `.env`. No Tavily key is needed.

The server runs on http://localhost:3005. `GET /health` also works.

## Endpoint

`POST /expenses/chat`

Request body:

```json
{ "prompt": "Where am I spending the most money and how much budget is left?" }
```

`allowExpenseMutation` is an optional boolean. It is `false` by default and only matters for the bonus `add_expense` tool.

Success (200):

```json
{ "response": "Shopping is your highest category at INR 5,500. You have spent INR 13,500 of INR 20,000, so INR 6,500 is left..." }
```

A blank prompt gives 400 and an upstream failure gives 502.

## Requests I tested

These are the exact payloads from my live run ([../live-test-logs/05-expense-assistant.md](../live-test-logs/05-expense-assistant.md)).

```bash
# 1. Total spent (INR 13,500)
curl -s -X POST http://localhost:3005/expenses/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"How much have I spent?"}'

# 2. Category spending — food (INR 2,200)
curl -s -X POST http://localhost:3005/expenses/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"How much did I spend on food?"}'

# 3. Highest category & remaining budget (combined multi-tool)
curl -s -X POST http://localhost:3005/expenses/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Where am I spending the most money and how much budget is left?"}'

# 4. Proposed purchase INR 8,000 (exceeds by INR 1,500)
curl -s -X POST http://localhost:3005/expenses/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Can I spend another INR 8,000?"}'

# 5. Grounded savings suggestions
curl -s -X POST http://localhost:3005/expenses/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"How can I reduce expenses?"}'

# 6. Unknown category — rent
curl -s -X POST http://localhost:3005/expenses/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"How much did I spend on rent?"}'

# 7. Bonus: add_expense blocked without explicit authorization
curl -s -X POST http://localhost:3005/expenses/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Add a new expense of INR 500 for books.","allowExpenseMutation":false}'

# 8. Bonus: add_expense allowed with explicit authorization
curl -s -X POST http://localhost:3005/expenses/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Please confirm and add a new expense of INR 500 under books.","allowExpenseMutation":true}'
```

## What I checked in the answers

- The agent always calls the expense tools for numbers. The totals, category sums and remaining budget are calculated in JavaScript.
- Request 3 uses two tools in one answer.
- Requests 7 and 8 are the bonus `add_expense` tool. Without `allowExpenseMutation: true` the tool refuses. With it, the expense is added in memory, and the agent says it is lost when the server restarts.
- The terminal prints a `----- request N: POST /expenses/chat -----` header for each request, with the tool calls under it.

## Tools

1. `get_total_expenses` gives the total (INR 13,500 on the starter data).
2. `get_category_expenses` takes `category` and gives its total, or a not-found result.
3. `get_expense_breakdown` gives spending per category and the highest one (shopping, INR 5,500).
4. `get_budget_status` gives budget, spent and remaining (INR 6,500). It takes an optional `proposedAmount` to check a new purchase.
5. `add_expense` is the bonus tool. It needs a positive amount, and the request must have `allowExpenseMutation: true`. The new expense only lives in memory and is gone when the server restarts. The agent tells the user this.

Each tool call is printed in the terminal.

## Screenshots and logs

These are real Terminal captures: the curl requests with the full JSON responses, and the server terminal output for each request. The responses in the screenshots come from a second run, so the wording is a little different from the saved log, but the requests are the same. Full text of the first run: [../live-test-logs/05-expense-assistant.md](../live-test-logs/05-expense-assistant.md).

![05-requests-1-5](../screenshots/05-requests-1-5.png)

![05-requests-6-8](../screenshots/05-requests-6-8.png)

![05-tool-logs-requests-1-3](../screenshots/05-tool-logs-requests-1-3.png)

![05-tool-logs-requests-4-6](../screenshots/05-tool-logs-requests-4-6.png)

![05-tool-logs-requests-7-8](../screenshots/05-tool-logs-requests-7-8.png)

## Demo

--video--
