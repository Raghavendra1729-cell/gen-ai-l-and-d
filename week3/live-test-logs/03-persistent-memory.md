# Live run: 03-persistent-memory

Model: gemini-3.5-flash-lite, run on 2026-12-26. All data is made up.

## First turn

`POST /api/ai/chat` gave 200 (expected 200)

Request:

```json
{
  "conversationId": "demo-a-1798318768010",
  "prompt": "I am preparing for a DBMS exam. Explain a primary key in two lines."
}
```

Response:

```json
{
  "conversationId": "demo-a-1798318768010",
  "response": "A primary key is a unique label for each row in a database table. It ensures no two rows are exact duplicates and never contains empty values.\n\nExample: In a student table, the Student ID is the primary key because every student has a unique ID, unlike names which can repeat."
}
```

In MongoDB for demo-a-1798318768010: 1 conversation, 2 messages.

## Second turn

`POST /api/ai/chat` gave 200 (expected 200)

Request:

```json
{
  "conversationId": "demo-a-1798318768010",
  "prompt": "Give one example of it."
}
```

Response:

```json
{
  "conversationId": "demo-a-1798318768010",
  "response": "In a table of products, the Product ID is the primary key. Every item gets a unique ID number, so the system can tell them apart even if they have the exact same name or price."
}
```

In MongoDB for demo-a-1798318768010: 1 conversation, 4 messages.

The server was stopped and started again here.

## Same ID after the restart

`POST /api/ai/chat` gave 200 (expected 200)

Request:

```json
{
  "conversationId": "demo-a-1798318768010",
  "prompt": "Which exam am I preparing for?"
}
```

Response:

```json
{
  "conversationId": "demo-a-1798318768010",
  "response": "You are preparing for a DBMS exam."
}
```

## Another ID

`POST /api/ai/chat` gave 200 (expected 200)

Request:

```json
{
  "conversationId": "demo-b-1798318768010",
  "prompt": "Which exam am I preparing for?"
}
```

Response:

```json
{
  "conversationId": "demo-b-1798318768010",
  "response": "You have not told me which exam you are preparing for in this conversation, so I do not know it."
}
```

## List conversations

`GET /api/conversations` gave 200 (expected 200)

Response:

```json
[
  {
    "id": "demo-b-1798318768010",
    "title": "Which exam am I preparing for?",
    "updatedAt": "2026-12-26T20:59:35.240Z"
  },
  {
    "id": "demo-a-1798318768010",
    "title": "I am preparing for a DBMS exam. Explain a primary key in two lines.",
    "updatedAt": "2026-12-26T20:59:34.449Z"
  }
]
```

The first one in the list is demo-b-1798318768010, the chat used last.

## Messages of the first chat

`GET /api/conversations/demo-a-1798318768010/messages` gave 200 (expected 200)

Response:

```json
{
  "conversationId": "demo-a-1798318768010",
  "messages": [
    {
      "role": "user",
      "content": "I am preparing for a DBMS exam. Explain a primary key in two lines."
    },
    {
      "role": "assistant",
      "content": "A primary key is a unique label for each row in a database table. It ensures no two rows are exact duplicates and never contains empty values.\n\nExample: In a student table, the Student ID is the primary key because every student has a unique ID, unlike names which can repeat."
    },
    {
      "role": "user",
      "content": "Give one example of it."
    },
    {
      "role": "assistant",
      "content": "In a table of products, the Product ID is the primary key. Every item gets a unique ID number, so the system can tell them apart even if they have the exact same name or price."
    },
    {
      "role": "user",
      "content": "Which exam am I preparing for?"
    },
    {
      "role": "assistant",
      "content": "You are preparing for a DBMS exam."
    }
  ]
}
```

## Unknown conversation

`GET /api/conversations/not-here/messages` gave 404 (expected 404)

Response:

```json
{
  "error": "Conversation not found."
}
```

## Bad ID

`POST /api/ai/chat` gave 400 (expected 400)

Request:

```json
{
  "conversationId": "a b",
  "prompt": "hi"
}
```

Response:

```json
{
  "error": "Conversation ID must be 1 to 100 letters, digits, hyphens or underscores."
}
```

Two of the saved documents:

```json
[
  {
    "_id": "demo-a-1798318768010",
    "__v": 0,
    "createdAt": "2026-12-26T20:59:31.807Z",
    "title": "I am preparing for a DBMS exam. Explain a primary key in two lines.",
    "updatedAt": "2026-12-26T20:59:34.449Z"
  },
  {
    "_id": "6b302ab317b3e40eb51a8dfd",
    "conversationId": "demo-a-1798318768010",
    "role": "user",
    "content": "I am preparing for a DBMS exam. Explain a primary key in two lines.",
    "__v": 0,
    "createdAt": "2026-12-26T20:59:31.822Z",
    "updatedAt": "2026-12-26T20:59:31.822Z"
  },
  {
    "_id": "6b302ab317b3e40eb51a8dfe",
    "conversationId": "demo-a-1798318768010",
    "role": "assistant",
    "content": "A primary key is a unique label for each row in a database table. It ensures no two rows are exact duplicates and never contains empty values.\n\nExample: In a student table, the Student ID is the primary key because every student has a unique ID, unlike names which can repeat.",
    "__v": 0,
    "createdAt": "2026-12-26T20:59:31.823Z",
    "updatedAt": "2026-12-26T20:59:31.823Z"
  }
]
```
