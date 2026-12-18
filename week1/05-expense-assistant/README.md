# Assignment 05 - AI Smart Expense Assistant

An Express API with one LangChain agent and four expense tools. All the maths (totals, category sums, remaining budget) is done in JavaScript, not by the model. Amounts are in INR. The data is the starter list from the assignment with a budget of 20000.

## Setup and run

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

```bash
# 1. Total spent
curl -s -X POST http://localhost:3005/expenses/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"How much have I spent?"}'

# 2. Food spending
curl -s -X POST http://localhost:3005/expenses/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"How much did I spend on food?"}'

# 3. Two questions at once
curl -s -X POST http://localhost:3005/expenses/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Where am I spending the most money and how much budget is left?"}'

# 4. Extra INR 8,000 purchase
curl -s -X POST http://localhost:3005/expenses/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Can I spend another INR 8,000?"}'

# 5. Category that is not recorded
curl -s -X POST http://localhost:3005/expenses/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"How much did I spend on rent?"}'

# 6. Bonus: add an expense
curl -s -X POST http://localhost:3005/expenses/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Please confirm and add INR 500 under books.","allowExpenseMutation":true}'
```

## Tools

1. `get_total_expenses` gives the total (INR 13,500 on the starter data).
2. `get_category_expenses` takes `category` and gives its total, or a not-found result.
3. `get_expense_breakdown` gives spending per category and the highest one (shopping, INR 5,500).
4. `get_budget_status` gives budget, spent and remaining (INR 6,500). It takes an optional `proposedAmount` to check a new purchase.
5. `add_expense` is the bonus tool. It needs a positive amount, and the request must have `allowExpenseMutation: true`. The new expense only lives in memory and is gone when the server restarts. The agent tells the user this.

Each tool call is printed in the terminal.

## Screenshots and logs

Responses: [../screenshots/05-expense-assistant-responses.png](../screenshots/05-expense-assistant-responses.png). Terminal tool logs: [../screenshots/05-expense-assistant-tool-logs.png](../screenshots/05-expense-assistant-tool-logs.png). Full text: [../live-test-logs/05-expense-assistant.md](../live-test-logs/05-expense-assistant.md).

![Assignment 05 responses](../screenshots/05-expense-assistant-responses.png)

![Assignment 05 tool logs](../screenshots/05-expense-assistant-tool-logs.png)

## Demo

--video--
