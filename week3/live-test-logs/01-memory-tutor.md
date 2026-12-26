# Live run: 01-memory-tutor

Model: gemini-3.5-flash-lite, run on 2026-12-26. All data is made up.

## Chat A says JavaScript

`POST /api/tutor/chat` gave 200 (expected 200)

Request:

```json
{
  "conversationId": "chat-a",
  "prompt": "My preferred language is JavaScript. Explain closures with a small example."
}
```

Response:

```json
{
  "conversationId": "chat-a",
  "response": "A closure is just a function that remembers the variables from the place where it was created, even after that outer function has finished running. \n\nThink of it like a backpack. The inner function packs up the variables it needs from the outside world and carries them along, no matter where it goes later in your code. We often use them to keep data private.\n\nHere is a small example:\n\n```javascript\nfunction createCounter() {\n  let count = 0; // This variable is kept safe inside the closure\n  return function() {\n    count++;\n    console.log(count);\n  };\n}\n\nconst myCounter = createCounter();\nmyCounter(); // Prints 1\nmyCounter(); // Prints 2\n```\n\nEven though `createCounter` finished running, the inner function still remembers `count` and adds to it every time we call `myCounter()`."
}
```

## Chat B says Python

`POST /api/tutor/chat` gave 200 (expected 200)

Request:

```json
{
  "conversationId": "chat-b",
  "prompt": "My preferred language is Python. Just say hello."
}
```

Response:

```json
{
  "conversationId": "chat-b",
  "response": "Hello! It is great to work with you in Python today. Let me know what you would like to learn or practice!"
}
```

## Chat A is asked

`POST /api/tutor/chat` gave 200 (expected 200)

Request:

```json
{
  "conversationId": "chat-a",
  "prompt": "Which language do I prefer?"
}
```

Response:

```json
{
  "conversationId": "chat-a",
  "response": "You prefer JavaScript! You told me that at the very beginning of our conversation."
}
```

## Chat B is asked

`POST /api/tutor/chat` gave 200 (expected 200)

Request:

```json
{
  "conversationId": "chat-b",
  "prompt": "Which language do I prefer?"
}
```

Response:

```json
{
  "conversationId": "chat-b",
  "response": "You prefer Python!"
}
```

## Chat A follow-up

`POST /api/tutor/chat` gave 200 (expected 200)

Request:

```json
{
  "conversationId": "chat-a",
  "prompt": "Explain the previous example again, but simpler."
}
```

Response:

```json
{
  "conversationId": "chat-a",
  "response": "Imagine a magic box. \n\nWhen you run `createCounter()`, it builds a little variable called `count` (set to `0`) and puts it inside a box. Then, it hands you a button (the inner function) that can change what is inside the box. \n\nEven though the setup function is done, the button still remembers the box! Every time you press the button, it looks inside, adds 1 to `count`, and tells you the new number. \n\n```javascript\nconst myCounter = createCounter();\nmyCounter(); // Adds 1 and says: 1\n```\n\n`count` is kept safe and hidden inside, and only your button can reach it."
}
```

## Clear chat A

`DELETE /api/tutor/conversations/chat-a` gave 204 (expected 204)

## Chat A after clearing

`POST /api/tutor/chat` gave 200 (expected 200)

Request:

```json
{
  "conversationId": "chat-a",
  "prompt": "Which language do I prefer?"
}
```

Response:

```json
{
  "conversationId": "chat-a",
  "response": "You haven't told me which programming language you prefer yet in our conversation! \n\nOnce you let me know, I'll remember it for our chats. What language are you currently working with?"
}
```

## Chat B is not affected

`POST /api/tutor/chat` gave 200 (expected 200)

Request:

```json
{
  "conversationId": "chat-b",
  "prompt": "Which language do I prefer?"
}
```

Response:

```json
{
  "conversationId": "chat-b",
  "response": "You prefer Python!"
}
```

## Bad ID

`POST /api/tutor/chat` gave 400 (expected 400)

Request:

```json
{
  "conversationId": "chat a!",
  "prompt": "hi"
}
```

Response:

```json
{
  "error": "Conversation ID must be 1 to 100 letters, digits, hyphens or underscores."
}
```

## Empty prompt

`POST /api/tutor/chat` gave 400 (expected 400)

Request:

```json
{
  "conversationId": "chat-a",
  "prompt": "   "
}
```

Response:

```json
{
  "error": "Prompt is required."
}
```

The server was stopped and started again here.

## Chat B after a restart

`POST /api/tutor/chat` gave 200 (expected 200)

Request:

```json
{
  "conversationId": "chat-b",
  "prompt": "Which language do I prefer?"
}
```

Response:

```json
{
  "conversationId": "chat-b",
  "response": "You have not told me which programming language you prefer yet in our conversation! \n\nOnce you let me know, I can tailor my examples just for you."
}
```

The server was started again with a wrong Gemini key here, so the next call really fails.

## When Gemini fails

`POST /api/tutor/chat` gave 502 (expected 502)

Request:

```json
{
  "conversationId": "chat-b",
  "prompt": "What is a closure?"
}
```

Response:

```json
{
  "error": "The AI service failed. Please try again."
}
```
