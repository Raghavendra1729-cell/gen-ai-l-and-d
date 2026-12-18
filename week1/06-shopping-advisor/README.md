# Assignment 06 - AI Shopping Advisor and Market Comparison Agent

An Express API with one LangChain agent that has three store tools plus Tavily search. Store questions (price, stock, filters) use my own tools. Tavily is only used when someone asks for online prices or a comparison. All store prices are in INR.

## Setup and run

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

```bash
# 1. Price lookup, no Tavily
curl -s -X POST http://localhost:3006/shopping/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Price of MacBook Air?"}'

# 2. Laptops up to 60000 (inclusive)
curl -s -X POST http://localhost:3006/shopping/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Laptops under or equal to INR 60,000?"}'

# 3. Stock check
curl -s -X POST http://localhost:3006/shopping/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Is Dell Inspiron available?"}'

# 4. Recommendation for a student
curl -s -X POST http://localhost:3006/shopping/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"I am a software engineering student looking for a laptop within 60000 with at least 16GB RAM. What should I buy from your store?"}'

# 5. Store price vs online prices
curl -s -X POST http://localhost:3006/shopping/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Compare ASUS Vivobook with online prices"}'

# 6. Laptop and accessories in a budget (bonus tool)
curl -s -X POST http://localhost:3006/shopping/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Can I buy an available 16GB laptop plus a mouse and mechanical keyboard within INR 60,000?"}'

# 7. General question, no tools
curl -s -X POST http://localhost:3006/shopping/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"What is an operating system?"}'
```

## Tools

1. `search_product` takes `productName` and gives price, RAM, category and stock.
2. `filter_products` takes `category`, optional `maxPrice` (inclusive) and optional `minRamGB`. It returns every match with its stock, so out-of-stock items are shown but not recommended.
3. `check_stock` takes `productName` and says if it is available.
4. `calculate_bundle_cost` is the bonus tool. It adds up several products with quantities, checks stock and checks an optional budget.
5. Tavily search for external prices. The catalogue has no exact model numbers, so the answer says the comparison is not exact. It shows the source links Tavily returned.

External tool calls are printed in the terminal, and so are the store tool calls.

## Screenshots and logs

Responses: [../screenshots/06-shopping-advisor-responses.png](../screenshots/06-shopping-advisor-responses.png). Terminal tool logs: [../screenshots/06-shopping-advisor-tool-logs.png](../screenshots/06-shopping-advisor-tool-logs.png). Full text: [../live-test-logs/06-shopping-advisor.md](../live-test-logs/06-shopping-advisor.md).

![Assignment 06 responses](../screenshots/06-shopping-advisor-responses.png)

![Assignment 06 tool logs](../screenshots/06-shopping-advisor-tool-logs.png)

## Demo

--video--
