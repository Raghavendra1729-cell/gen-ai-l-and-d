# Assignment 06 - AI Shopping Advisor and Market Comparison Agent

An Express API with one LangChain agent that has three store tools plus Tavily search. Store questions (price, stock, filters) use my own tools. Tavily is only used when someone asks for online prices or a comparison. All store prices are in INR.

## Setup and run

Run `npm install` once from the `week1` folder, not from inside this folder. The six assignments are npm workspaces and they all use the shared package in `week1/shared`, so the install at the top level links it.

From the `week1` folder:

```bash
npm install
cp .env.example .env
npm run start:06
```

Set `GEMINI_API_KEY` and `GEMINI_MODEL` in `.env`. Also set `TAVILY_API_KEY`.

The server runs on http://localhost:3006. `GET /health` also works.

## Endpoint

`POST /shopping/chat`

Request body:

```json
{ "prompt": "I am a software engineering student looking for a laptop within 60000 with at least 16GB RAM. What should I buy from your store?" }
```

Success (200):

```json
{ "response": "The ASUS Vivobook costs INR 55,000, has 16GB RAM and is in stock. The Dell Inspiron also fits but is out of stock..." }
```

A blank prompt gives 400 and an upstream failure gives 502.

## Requests I tested

These are the exact payloads from my live run ([../live-test-logs/06-shopping-advisor.md](../live-test-logs/06-shopping-advisor.md)).

```bash
# 1. Internal price lookup (MacBook Air -> INR 90,000)
curl -s -X POST http://localhost:3006/shopping/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Price of MacBook Air?"}'

# 2. Inclusive filter <= INR 60,000 with stock disclosure
curl -s -X POST http://localhost:3006/shopping/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Laptops under or equal to INR 60,000?"}'

# 3. Stock check (Dell Inspiron -> Out of stock)
curl -s -X POST http://localhost:3006/shopping/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Is Dell Inspiron available?"}'

# 4. Recommend available 16GB laptop within INR 60,000 (ASUS Vivobook)
curl -s -X POST http://localhost:3006/shopping/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"I am a software engineering student looking for a laptop within 60000 with at least 16GB RAM. What should I buy from your store?"}'

# 5. Hybrid internal + Tavily comparison (disclose model uncertainty)
curl -s -X POST http://localhost:3006/shopping/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Compare ASUS Vivobook with online prices"}'

# 6. Multi-tool + Bonus bundle calculation within INR 60,000
curl -s -X POST http://localhost:3006/shopping/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Can I buy an available 16GB laptop along with a mouse and mechanical keyboard within INR 60,000?"}'

# 7. General knowledge direct LLM answer
curl -s -X POST http://localhost:3006/shopping/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"What is an operating system?"}'
```

## What I checked in the answers

- Request 3: when the stock is 0 the answer starts with "Not available - out of stock", not "Yes".
- Request 5 is the Tavily comparison. The prompt only allows prices that appear in the search results, each with its URL, and says the store catalog has no exact model numbers so it is not a like-for-like comparison.
- Request 6 uses the bonus `calculate_bundle_cost` tool together with `filter_products`.
- Every Tavily call is logged in the terminal with the full list of result URLs, under a `----- request N: ... -----` header. Requests that only use the store tools show the header and the store tool calls, and no Tavily lines.

## Tools

1. `search_product` takes `productName` and gives price, RAM, category and stock.
2. `filter_products` takes `category`, optional `maxPrice` (inclusive) and optional `minRamGB`. It returns every match with its stock, so out-of-stock items are shown but not recommended.
3. `check_stock` takes `productName` and says if it is available.
4. `calculate_bundle_cost` is the bonus tool. It adds up several products with quantities, checks stock and checks an optional budget.
5. Tavily search for external prices. The catalogue has no exact model numbers, so the answer says the comparison is not exact. It shows the source links Tavily returned.

External tool calls are printed in the terminal, and so are the store tool calls.

## Screenshots and logs

These are real Terminal captures: the curl requests with the full JSON responses, and the server terminal output for each request. The responses in the screenshots come from a second run, so the wording is a little different from the saved log, but the requests are the same. Full text of the first run: [../live-test-logs/06-shopping-advisor.md](../live-test-logs/06-shopping-advisor.md).

![06-requests-1-5](../screenshots/06-requests-1-5.png)

![06-requests-6-7](../screenshots/06-requests-6-7.png)

![06-tool-logs-requests-1-4](../screenshots/06-tool-logs-requests-1-4.png)

![06-tool-logs-request-5](../screenshots/06-tool-logs-request-5.png)

![06-tool-logs-request-6](../screenshots/06-tool-logs-request-6.png)

![06-tool-logs-request-7](../screenshots/06-tool-logs-request-7.png)

## Demo

--video--
