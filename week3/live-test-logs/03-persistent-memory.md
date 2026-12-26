# Live run: 03-persistent-memory

Model: gemini-3.5-flash-lite, run on 2026-12-26. All data is made up.

## First turn

`POST /api/ai/chat` gave 200 (expected 200)

Request:

```json
{
  "conversationId": "demo-a-1798320232158",
  "prompt": "I am preparing for a DBMS exam. Explain a primary key in two lines."
}
```

Response:

```json
{
  "conversationId": "demo-a-1798320232158",
  "response": "A primary key is a column (or set of columns) in a database table that uniquely identifies each row. It ensures that no two rows are identical and does not allow missing (null) values. \n\nExample: In a student table, the `StudentID` column can be the primary key because every student has a unique ID number."
}
```

In MongoDB for demo-a-1798320232158: 1 conversation, 2 messages.

## Second turn

`POST /api/ai/chat` gave 200 (expected 200)

Request:

```json
{
  "conversationId": "demo-a-1798320232158",
  "prompt": "Give one example of it."
}
```

Response:

```json
{
  "conversationId": "demo-a-1798320232158",
  "response": "In a table of employees, the `EmployeeID` can be the primary key because every worker has a unique ID number, and no two people can share the same one."
}
```

In MongoDB for demo-a-1798320232158: 1 conversation, 4 messages.

The server was stopped and started again here.

## Same ID after the restart

`POST /api/ai/chat` gave 200 (expected 200)

Request:

```json
{
  "conversationId": "demo-a-1798320232158",
  "prompt": "Which exam am I preparing for?"
}
```

Response:

```json
{
  "conversationId": "demo-a-1798320232158",
  "response": "You are preparing for a DBMS exam."
}
```

## Another ID

`POST /api/ai/chat` gave 200 (expected 200)

Request:

```json
{
  "conversationId": "demo-b-1798320232158",
  "prompt": "Which exam am I preparing for?"
}
```

Response:

```json
{
  "conversationId": "demo-b-1798320232158",
  "response": "I do not know which exam you are preparing for, because you have not mentioned it in our conversation yet."
}
```

## List conversations

`GET /api/conversations` gave 200 (expected 200)

Response:

```json
[
  {
    "id": "demo-b-1798320232158",
    "title": "Which exam am I preparing for?",
    "updatedAt": "2026-12-26T21:23:56.836Z"
  },
  {
    "id": "demo-a-1798320232158",
    "title": "I am preparing for a DBMS exam. Explain a primary key in two lines.",
    "updatedAt": "2026-12-26T21:23:55.942Z"
  },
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

The first one in the list is demo-b-1798320232158, the chat used last.

## Messages of the first chat

`GET /api/conversations/demo-a-1798320232158/messages` gave 200 (expected 200)

Response:

```json
{
  "conversationId": "demo-a-1798320232158",
  "messages": [
    {
      "role": "user",
      "content": "I am preparing for a DBMS exam. Explain a primary key in two lines."
    },
    {
      "role": "assistant",
      "content": "A primary key is a column (or set of columns) in a database table that uniquely identifies each row. It ensures that no two rows are identical and does not allow missing (null) values. \n\nExample: In a student table, the `StudentID` column can be the primary key because every student has a unique ID number."
    },
    {
      "role": "user",
      "content": "Give one example of it."
    },
    {
      "role": "assistant",
      "content": "In a table of employees, the `EmployeeID` can be the primary key because every worker has a unique ID number, and no two people can share the same one."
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

The server was started again with a wrong Gemini key here, so the next call really fails.

In MongoDB for demo-a-1798320232158: 1 conversation, 6 messages.

## When Gemini fails

`POST /api/ai/chat` gave 502 (expected 502)

Request:

```json
{
  "conversationId": "demo-a-1798320232158",
  "prompt": "What is a foreign key?"
}
```

Response:

```json
{
  "error": "The AI service failed. Please try again."
}
```

In MongoDB for demo-a-1798320232158: 1 conversation, 6 messages.

Two of the saved documents:

```json
[
  {
    "_id": "demo-a-1798320232158",
    "__v": 0,
    "createdAt": "2026-12-26T21:23:53.839Z",
    "title": "I am preparing for a DBMS exam. Explain a primary key in two lines.",
    "updatedAt": "2026-12-26T21:23:55.942Z"
  },
  {
    "_id": "6b303069390e1f7649c36d73",
    "conversationId": "demo-a-1798320232158",
    "role": "user",
    "content": "I am preparing for a DBMS exam. Explain a primary key in two lines.",
    "__v": 0,
    "createdAt": "2026-12-26T21:23:53.853Z",
    "updatedAt": "2026-12-26T21:23:53.853Z"
  },
  {
    "_id": "6b303069390e1f7649c36d74",
    "conversationId": "demo-a-1798320232158",
    "role": "assistant",
    "content": "A primary key is a column (or set of columns) in a database table that uniquely identifies each row. It ensures that no two rows are identical and does not allow missing (null) values. \n\nExample: In a student table, the `StudentID` column can be the primary key because every student has a unique ID number.",
    "__v": 0,
    "createdAt": "2026-12-26T21:23:53.854Z",
    "updatedAt": "2026-12-26T21:23:53.854Z"
  }
]
```
