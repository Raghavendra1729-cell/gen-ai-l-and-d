# Live run: 01-study-plan

Model: gemini-3.5-flash-lite, run on 2026-12-26. All data is made up.

## Create the goal

`POST /api/goals` gave 201 (expected 201)

Request:

```json
{
  "subject": "React",
  "topics": [
    "Hooks",
    "Routing",
    "Redux"
  ],
  "deadline": "2026-12-30",
  "hoursPerDay": 1.5,
  "proficiency": "Beginner"
}
```

Response:

```json
{
  "subject": "React",
  "topics": [
    "Hooks",
    "Routing",
    "Redux"
  ],
  "deadline": "2026-12-30T00:00:00.000Z",
  "hoursPerDay": 1.5,
  "proficiency": "Beginner",
  "_id": "6b30303c189a4d056495ee51",
  "createdAt": "2026-12-26T21:23:08.490Z",
  "updatedAt": "2026-12-26T21:23:08.490Z",
  "__v": 0
}
```

## Preview, 5 days and 7.5 hours

`POST /api/plans/preview` gave 200 (expected 200)

Request:

```json
{
  "goalId": "6b30303c189a4d056495ee51"
}
```

Response:

```json
{
  "goalId": "6b30303c189a4d056495ee51",
  "days": 5,
  "availableHours": 7.5,
  "goalVersion": "2026-12-26T21:23:08.490Z",
  "generatedPlan": "Day 1:\n06:00 PM - 06:15 PM: Introduction to React state and basic component lifecycle concepts\n06:15 PM - 07:15 PM: Learn useState and useEffect hooks with simple examples\n07:15 PM - 07:30 PM: Practice writing a basic counter component using hooks\n\nDay 2:\n06:00 PM - 06:20 PM: Explore advanced built-in hooks like useContext and useRef\n06:20 PM - 07:15 PM: Build a small hands-on form validation component using custom or standard hooks\n07:15 PM - 07:30 PM: Review and debug hook dependencies and common pitfalls\n\nDay 3:\n06:00 PM - 06:15 PM: Introduction to single-page application routing concepts\n06:15 PM - 07:15 PM: Learn React Router setup, routes, links, and navigation parameters\n07:15 PM - 07:30 PM: Implement multi-page navigation in a practice app\n\nDay 4:\n06:00 PM - 06:15 PM: Introduction to global state management and Redux architecture\n06:15 PM - 07:15 PM: Set up Redux Toolkit, create slices, and configure the store\n07:15 PM - 07:30 PM: Connect components to the Redux store to read and update state\n\nDay 5:\n06:00 PM - 06:30 PM: Connect Redux actions with asynchronous data flow or advanced routing protection\n06:30 PM - 07:00 PM: Build a mini project integrating hooks, routing, and Redux together\n07:00 PM - 07:30 PM: Comprehensive final revision of all React topics learned",
  "previewId": "8f152fe2-8684-4a6f-999e-34e65f84a017"
}
```

## Regenerate

`POST /api/plans/preview` gave 200 (expected 200)

Request:

```json
{
  "goalId": "6b30303c189a4d056495ee51"
}
```

Response:

```json
{
  "goalId": "6b30303c189a4d056495ee51",
  "days": 5,
  "availableHours": 7.5,
  "goalVersion": "2026-12-26T21:23:08.490Z",
  "generatedPlan": "Day 1:\n05:00 PM - 05:45 PM: Introduction to React Hooks, understanding useState and useEffect basics\n05:45 PM - 06:30 PM: Hands-on practice building a simple counter and data fetcher using basic hooks\n\nDay 2:\n05:00 PM - 05:45 PM: Exploring advanced React Hooks like useContext and custom hooks\n05:45 PM - 06:30 PM: Hands-on practice implementing a theme switcher with useContext\n\nDay 3:\n05:00 PM - 05:45 PM: Introduction to React Router, setting up routes and navigating between pages\n05:45 PM - 06:30 PM: Hands-on practice creating a multi-page layout with dynamic route parameters\n\nDay 4:\n05:00 PM - 05:45 PM: Introduction to Redux Toolkit, store configuration, and actions\n05:45 PM - 06:30 PM: Hands-on practice connecting a React component to the Redux store\n\nDay 5:\n05:00 PM - 05:30 PM: Deep dive into Redux state management with slices and reducers\n05:30 PM - 06:00 PM: Final hands-on integration combining Hooks, Routing, and Redux\n06:00 PM - 06:30 PM: Comprehensive revision of all topics and Q and A self-review",
  "previewId": "b5a40668-e9c9-460a-9f1e-3de85597c9a3"
}
```

Plans in MongoDB before the previews: 2, after two previews: 2.

## Confirm the preview

`POST /api/plans/confirm` gave 201 (expected 201)

Request:

```json
{
  "goalId": "6b30303c189a4d056495ee51",
  "days": 5,
  "availableHours": 7.5,
  "goalVersion": "2026-12-26T21:23:08.490Z",
  "generatedPlan": "Day 1:\n05:00 PM - 05:45 PM: Introduction to React Hooks, understanding useState and useEffect basics\n05:45 PM - 06:30 PM: Hands-on practice building a simple counter and data fetcher using basic hooks\n\nDay 2:\n05:00 PM - 05:45 PM: Exploring advanced React Hooks like useContext and custom hooks\n05:45 PM - 06:30 PM: Hands-on practice implementing a theme switcher with useContext\n\nDay 3:\n05:00 PM - 05:45 PM: Introduction to React Router, setting up routes and navigating between pages\n05:45 PM - 06:30 PM: Hands-on practice creating a multi-page layout with dynamic route parameters\n\nDay 4:\n05:00 PM - 05:45 PM: Introduction to Redux Toolkit, store configuration, and actions\n05:45 PM - 06:30 PM: Hands-on practice connecting a React component to the Redux store\n\nDay 5:\n05:00 PM - 05:30 PM: Deep dive into Redux state management with slices and reducers\n05:30 PM - 06:00 PM: Final hands-on integration combining Hooks, Routing, and Redux\n06:00 PM - 06:30 PM: Comprehensive revision of all topics and Q and A self-review",
  "previewId": "b5a40668-e9c9-460a-9f1e-3de85597c9a3"
}
```

Response:

```json
{
  "goalId": "6b30303c189a4d056495ee51",
  "title": "AI plan: React",
  "generatedPlan": "Day 1:\n05:00 PM - 05:45 PM: Introduction to React Hooks, understanding useState and useEffect basics\n05:45 PM - 06:30 PM: Hands-on practice building a simple counter and data fetcher using basic hooks\n\nDay 2:\n05:00 PM - 05:45 PM: Exploring advanced React Hooks like useContext and custom hooks\n05:45 PM - 06:30 PM: Hands-on practice implementing a theme switcher with useContext\n\nDay 3:\n05:00 PM - 05:45 PM: Introduction to React Router, setting up routes and navigating between pages\n05:45 PM - 06:30 PM: Hands-on practice creating a multi-page layout with dynamic route parameters\n\nDay 4:\n05:00 PM - 05:45 PM: Introduction to Redux Toolkit, store configuration, and actions\n05:45 PM - 06:30 PM: Hands-on practice connecting a React component to the Redux store\n\nDay 5:\n05:00 PM - 05:30 PM: Deep dive into Redux state management with slices and reducers\n05:30 PM - 06:00 PM: Final hands-on integration combining Hooks, Routing, and Redux\n06:00 PM - 06:30 PM: Comprehensive revision of all topics and Q and A self-review",
  "source": "ai",
  "previewId": "b5a40668-e9c9-460a-9f1e-3de85597c9a3",
  "_id": "6b30303f189a4d056495ee52",
  "createdAt": "2026-12-26T21:23:11.852Z",
  "updatedAt": "2026-12-26T21:23:11.852Z",
  "__v": 0
}
```

Plans in MongoDB after confirming: 3.

## Confirm the same preview again

`POST /api/plans/confirm` gave 409 (expected 409)

Request:

```json
{
  "goalId": "6b30303c189a4d056495ee51",
  "days": 5,
  "availableHours": 7.5,
  "goalVersion": "2026-12-26T21:23:08.490Z",
  "generatedPlan": "Day 1:\n05:00 PM - 05:45 PM: Introduction to React Hooks, understanding useState and useEffect basics\n05:45 PM - 06:30 PM: Hands-on practice building a simple counter and data fetcher using basic hooks\n\nDay 2:\n05:00 PM - 05:45 PM: Exploring advanced React Hooks like useContext and custom hooks\n05:45 PM - 06:30 PM: Hands-on practice implementing a theme switcher with useContext\n\nDay 3:\n05:00 PM - 05:45 PM: Introduction to React Router, setting up routes and navigating between pages\n05:45 PM - 06:30 PM: Hands-on practice creating a multi-page layout with dynamic route parameters\n\nDay 4:\n05:00 PM - 05:45 PM: Introduction to Redux Toolkit, store configuration, and actions\n05:45 PM - 06:30 PM: Hands-on practice connecting a React component to the Redux store\n\nDay 5:\n05:00 PM - 05:30 PM: Deep dive into Redux state management with slices and reducers\n05:30 PM - 06:00 PM: Final hands-on integration combining Hooks, Routing, and Redux\n06:00 PM - 06:30 PM: Comprehensive revision of all topics and Q and A self-review",
  "previewId": "b5a40668-e9c9-460a-9f1e-3de85597c9a3"
}
```

Response:

```json
{
  "error": "This preview is already saved."
}
```

## Edit the goal

`PUT /api/goals/6b30303c189a4d056495ee51` gave 200 (expected 200)

Request:

```json
{
  "subject": "React",
  "topics": [
    "Hooks",
    "Routing",
    "Redux"
  ],
  "deadline": "2026-12-30",
  "hoursPerDay": 2,
  "proficiency": "Beginner"
}
```

Response:

```json
{
  "_id": "6b30303c189a4d056495ee51",
  "subject": "React",
  "topics": [
    "Hooks",
    "Routing",
    "Redux"
  ],
  "deadline": "2026-12-30T00:00:00.000Z",
  "hoursPerDay": 2,
  "proficiency": "Beginner",
  "createdAt": "2026-12-26T21:23:08.490Z",
  "updatedAt": "2026-12-26T21:23:11.875Z",
  "__v": 0
}
```

## Confirm with the old goal version

`POST /api/plans/confirm` gave 409 (expected 409)

Request:

```json
{
  "goalId": "6b30303c189a4d056495ee51",
  "days": 5,
  "availableHours": 7.5,
  "goalVersion": "2026-12-26T21:23:08.490Z",
  "generatedPlan": "Day 1:\n05:00 PM - 05:45 PM: Introduction to React Hooks, understanding useState and useEffect basics\n05:45 PM - 06:30 PM: Hands-on practice building a simple counter and data fetcher using basic hooks\n\nDay 2:\n05:00 PM - 05:45 PM: Exploring advanced React Hooks like useContext and custom hooks\n05:45 PM - 06:30 PM: Hands-on practice implementing a theme switcher with useContext\n\nDay 3:\n05:00 PM - 05:45 PM: Introduction to React Router, setting up routes and navigating between pages\n05:45 PM - 06:30 PM: Hands-on practice creating a multi-page layout with dynamic route parameters\n\nDay 4:\n05:00 PM - 05:45 PM: Introduction to Redux Toolkit, store configuration, and actions\n05:45 PM - 06:30 PM: Hands-on practice connecting a React component to the Redux store\n\nDay 5:\n05:00 PM - 05:30 PM: Deep dive into Redux state management with slices and reducers\n05:30 PM - 06:00 PM: Final hands-on integration combining Hooks, Routing, and Redux\n06:00 PM - 06:30 PM: Comprehensive revision of all topics and Q and A self-review"
}
```

Response:

```json
{
  "error": "The goal changed after this preview. Create a new preview."
}
```

## Goal with a past deadline

`POST /api/goals` gave 201 (expected 201)

Request:

```json
{
  "subject": "React",
  "topics": [
    "Hooks",
    "Routing",
    "Redux"
  ],
  "deadline": "2026-12-25",
  "hoursPerDay": 1.5,
  "proficiency": "Beginner"
}
```

Response:

```json
{
  "subject": "React",
  "topics": [
    "Hooks",
    "Routing",
    "Redux"
  ],
  "deadline": "2026-12-25T00:00:00.000Z",
  "hoursPerDay": 1.5,
  "proficiency": "Beginner",
  "_id": "6b30303f189a4d056495ee54",
  "createdAt": "2026-12-26T21:23:11.889Z",
  "updatedAt": "2026-12-26T21:23:11.889Z",
  "__v": 0
}
```

## Preview for the past deadline

`POST /api/plans/preview` gave 400 (expected 400)

Request:

```json
{
  "goalId": "6b30303f189a4d056495ee54"
}
```

Response:

```json
{
  "error": "The deadline of this goal has already passed."
}
```

## Goal 31 days long

`POST /api/goals` gave 201 (expected 201)

Request:

```json
{
  "subject": "React",
  "topics": [
    "Hooks",
    "Routing",
    "Redux"
  ],
  "deadline": "2027-01-25",
  "hoursPerDay": 1.5,
  "proficiency": "Beginner"
}
```

Response:

```json
{
  "subject": "React",
  "topics": [
    "Hooks",
    "Routing",
    "Redux"
  ],
  "deadline": "2027-01-25T00:00:00.000Z",
  "hoursPerDay": 1.5,
  "proficiency": "Beginner",
  "_id": "6b30303f189a4d056495ee55",
  "createdAt": "2026-12-26T21:23:11.895Z",
  "updatedAt": "2026-12-26T21:23:11.895Z",
  "__v": 0
}
```

## Preview for 31 days

`POST /api/plans/preview` gave 400 (expected 400)

Request:

```json
{
  "goalId": "6b30303f189a4d056495ee55"
}
```

Response:

```json
{
  "error": "AI plans can cover at most 30 days."
}
```

## Invalid goal ID

`POST /api/plans/preview` gave 400 (expected 400)

Request:

```json
{
  "goalId": "abc"
}
```

Response:

```json
{
  "error": "Goal ID is not a valid ID."
}
```

## Unknown goal ID

`POST /api/plans/preview` gave 404 (expected 404)

Request:

```json
{
  "goalId": "64b000000000000000000000"
}
```

Response:

```json
{
  "error": "Study goal not found."
}
```

## Goal with a deadline today

`POST /api/goals` gave 201 (expected 201)

Request:

```json
{
  "subject": "React",
  "topics": [
    "Hooks",
    "Routing",
    "Redux"
  ],
  "deadline": "2026-12-26",
  "hoursPerDay": 1.5,
  "proficiency": "Beginner"
}
```

Response:

```json
{
  "subject": "React",
  "topics": [
    "Hooks",
    "Routing",
    "Redux"
  ],
  "deadline": "2026-12-26T00:00:00.000Z",
  "hoursPerDay": 1.5,
  "proficiency": "Beginner",
  "_id": "6b30303f189a4d056495ee56",
  "createdAt": "2026-12-26T21:23:11.902Z",
  "updatedAt": "2026-12-26T21:23:11.902Z",
  "__v": 0
}
```

## Preview for a deadline today

`POST /api/plans/preview` gave 200 (expected 200)

Request:

```json
{
  "goalId": "6b30303f189a4d056495ee56"
}
```

Response:

```json
{
  "goalId": "6b30303f189a4d056495ee56",
  "days": 1,
  "availableHours": 1.5,
  "goalVersion": "2026-12-26T21:23:11.902Z",
  "generatedPlan": "Day 1:\n08:00 - 08:30: Introduction to React Hooks and hands-on practice with useState and useEffect\n08:30 - 09:00: Learn React Routing basics and implement simple page navigation\n09:00 - 09:20: Understand Redux fundamentals and state management\n09:20 - 09:30: Short revision of Hooks, Routing, and Redux concepts",
  "previewId": "0292ef71-f94b-4a7d-89dd-09bbde392fad"
}
```

## Confirm blank text

`POST /api/plans/confirm` gave 400 (expected 400)

Request:

```json
{
  "goalId": "6b30303c189a4d056495ee51",
  "days": 5,
  "availableHours": 7.5,
  "goalVersion": "2026-12-26T21:23:08.490Z",
  "generatedPlan": "   ",
  "previewId": "b5a40668-e9c9-460a-9f1e-3de85597c9a3"
}
```

Response:

```json
{
  "error": "Plan text is required."
}
```

The server was started again with a wrong Gemini key here, so the next call really fails.

## Preview when Gemini fails

`POST /api/plans/preview` gave 502 (expected 502)

Request:

```json
{
  "goalId": "6b30303c189a4d056495ee51"
}
```

Response:

```json
{
  "error": "The AI service failed. Please try again."
}
```

Plans in MongoDB before: 3, after: 3.
