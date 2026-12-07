# Assignment 05 — AI Smart Expense Assistant

Multi-tool LangChain agent (`createAgent()` + `ChatGoogle`) combining deterministic JavaScript financial calculations (in INR) with grounded budgeting guidance.

## Setup & Run

```bash
# From workspace root
npm install
cp .env.example .env   # Set GEMINI_API_KEY and GEMINI_MODEL (no Tavily key needed)
npm run start:05       # Starts on http://localhost:3005
```

## Custom Tools

1. `get_total_expenses` (`{}`) -> total expenditure (`INR 13,500` on starter data)
2. `get_category_expenses` (`{ category }`) -> category sum or structured not-found result
3. `get_expense_breakdown` (`{}`) -> grouped spending by category, percentages, and highest category (`shopping`: `INR 5,500`)
4. `get_budget_status` (`{ proposedAmount? }`) -> monthly budget (`INR 20,000`), spent (`INR 13,500`), remaining (`INR 6,500`), and deterministic affordability check for proposed spending
5. `add_expense` (**Bonus**, `{ category, amount, userConfirmed }`) -> validates positive finite amount, enforces explicit application-level authorization (`allowExpenseMutation: true` in HTTP body), and notes that in-memory changes reset on server restart

## API Endpoint

- **`POST /expenses/chat`**
  - **Request body:** `{ "prompt": "<question>", "allowExpenseMutation": false }` (`allowExpenseMutation` is optional and defaults to `false`)
  - **Success (`200`):** `{ "response": "<final natural-language answer>" }`

## Example Test Requests

```bash
# 1. Total expenses
curl -s -X POST http://localhost:3005/expenses/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"How much have I spent?"}'

# 2. Category expenses (food -> INR 2,200)
curl -s -X POST http://localhost:3005/expenses/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"How much did I spend on food?"}'

# 3. Combined multi-tool query
curl -s -X POST http://localhost:3005/expenses/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Where am I spending the most money and how much budget is left?"}'

# 4. Proposed purchase check (INR 8,000 exceeds budget by INR 1,500)
curl -s -X POST http://localhost:3005/expenses/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Can I spend another INR 8,000?"}'

# 5. Unknown category (rent)
curl -s -X POST http://localhost:3005/expenses/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"How much did I spend on rent?"}'

# 6. Bonus: Add expense with explicit authorization
curl -s -X POST http://localhost:3005/expenses/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Please confirm and add INR 500 under books.","allowExpenseMutation":true}'
```

## Live Test Screenshots & Tool Logs (`8/8 PASS`)

![Assignment 05 Live Responses](../screenshots/05-expense-assistant-responses.png)

![Assignment 05 Agent Tool Logs](../screenshots/05-expense-assistant-tool-logs.png)
