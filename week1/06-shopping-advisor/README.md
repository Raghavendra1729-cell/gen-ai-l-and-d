# Assignment 06 — AI Shopping Advisor and Market Comparison Agent

Hybrid LangChain agent (`createAgent()` + `ChatGoogle`) integrating deterministic internal store catalog tools with external **Tavily Search** for market price comparisons.

## Setup & Run

```bash
# From workspace root
npm install
cp .env.example .env   # Set GEMINI_API_KEY, GEMINI_MODEL, and TAVILY_API_KEY
npm run start:06       # Starts on http://localhost:3006
```

## Registered Tools

1. `search_product` (Custom) — looks up a store product's price (INR), specs, and stock
2. `filter_products` (Custom) — deterministic filter by `category`, inclusive `maxPrice`, and optional `minRamGB` (returns stock metadata so out-of-stock products are disclosed but never recommended as immediately purchasable)
3. `check_stock` (Custom) — returns exact availability status for a product
4. `calculate_bundle_cost` (Custom **Bonus**) — calculates combined INR cost of multiple selected items & quantities, checks stock sufficiency, and verifies budget fit
5. `TavilySearch` (External) — used only for external online price research/comparisons (never for routine store lookups); model/SKU uncertainty is explicitly disclosed alongside retrieved URLs

## API Endpoint

- **`POST /shopping/chat`**
  - **Request body:** `{ "prompt": "<shopping question>" }`
  - **Success (`200`):** `{ "response": "<final natural-language answer>" }`

## Example Test Requests

```bash
# 1. Internal price lookup (no Tavily call)
curl -s -X POST http://localhost:3006/shopping/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Price of MacBook Air?"}'

# 2. Inclusive budget filter with stock disclosure
curl -s -X POST http://localhost:3006/shopping/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Laptops under or equal to INR 60,000?"}'

# 3. Stock check (Dell Inspiron -> Out of stock)
curl -s -X POST http://localhost:3006/shopping/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Is Dell Inspiron available?"}'

# 4. Student recommendation (ASUS Vivobook)
curl -s -X POST http://localhost:3006/shopping/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"I am a software engineering student looking for a laptop within 60000 with at least 16GB RAM. What should I buy from your store?"}'

# 5. Hybrid internal + Tavily comparison
curl -s -X POST http://localhost:3006/shopping/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Compare ASUS Vivobook with online prices"}'

# 6. Multi-item bundle within INR 60,000 (Bonus tool)
curl -s -X POST http://localhost:3006/shopping/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Can I buy an available 16GB laptop plus a mouse and mechanical keyboard within INR 60,000?"}'

# 7. General knowledge direct LLM answer
curl -s -X POST http://localhost:3006/shopping/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"What is an operating system?"}'
```

## Live Test Screenshots & Tool Logs (`7/7 PASS`)

![Assignment 06 Live Responses](../screenshots/06-shopping-advisor-responses.png)

![Assignment 06 Agent Tool Logs](../screenshots/06-shopping-advisor-tool-logs.png)
