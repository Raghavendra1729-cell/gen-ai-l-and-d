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
  "_id": "6b302ab244a9c77043c602c7",
  "createdAt": "2026-12-26T20:59:30.138Z",
  "updatedAt": "2026-12-26T20:59:30.138Z",
  "__v": 0
}
```

## Preview, 5 days and 7.5 hours

`POST /api/plans/preview` gave 200 (expected 200)

Request:

```json
{
  "goalId": "6b302ab244a9c77043c602c7"
}
```

Response:

```json
{
  "goalId": "6b302ab244a9c77043c602c7",
  "days": 5,
  "availableHours": 7.5,
  "goalVersion": "2026-12-26T20:59:30.138Z",
  "generatedPlan": "Day 1:\n06:00 PM - 06:15 PM: Introduction to React state and basic component concepts.\n06:15 PM - 07:15 PM: Learn the basics of useState and useEffect hooks with simple examples.\n07:15 PM - 07:30 PM: Practice writing a small component using useState.\n\nDay 2:\n06:00 PM - 06:45 PM: Explore advanced built-in hooks like useContext and useRef.\n06:45 PM - 07:20 PM: Hands-on practice building a custom hook for form input.\n07:20 PM - 07:30 PM: Quick review of all hook concepts covered so far.\n\nDay 3:\n06:00 PM - 06:40 PM: Introduction to React Router and setting up multi-page navigation.\n06:40 PM - 07:20 PM: Practice using dynamic routes, Link, and useNavigate components.\n07:20 PM - 07:30 PM: Debug routing errors and review route configuration.\n\nDay 4:\n06:00 PM - 06:45 PM: Introduction to Redux Toolkit, store configuration, and slices.\n06:45 PM - 07:20 PM: Hands-on practice connecting components to the Redux store using useSelector and useDispatch.\n07:20 PM - 07:30 PM: Review Redux data flow and actions.\n\nDay 5:\n06:00 PM - 06:40 PM: Build a mini project integrating Hooks, Routing, and Redux together.\n06:40 PM - 07:15 PM: Troubleshoot issues, test functionality, and clean up code.\n07:15 PM - 07:30 PM: Final comprehensive revision of Hooks, Routing, and Redux.",
  "previewId": "ed02e066-3a26-421b-88c3-07eef88e1e88"
}
```

## Regenerate

`POST /api/plans/preview` gave 200 (expected 200)

Request:

```json
{
  "goalId": "6b302ab244a9c77043c602c7"
}
```

Response:

```json
{
  "goalId": "6b302ab244a9c77043c602c7",
  "days": 5,
  "availableHours": 7.5,
  "goalVersion": "2026-12-26T20:59:30.138Z",
  "generatedPlan": "Day 1:\n05:00 PM - 05:30 PM: Introduction to React Hooks and useState\n05:30 PM - 06:15 PM: Deep dive into useEffect and dependency arrays\n06:15 PM - 06:30 PM: Hands-on practice building a simple counter and toggle component\n\nDay 2:\n05:00 PM - 05:40 PM: Exploring custom hooks and useRef\n05:40 PM - 06:15 PM: Hands-on practice creating a custom input hook\n06:15 PM - 06:30 PM: Day 2 review of Hooks concepts\n\nDay 3:\n05:00 PM - 05:30 PM: Introduction to React Router and setup\n05:30 PM - 06:10 PM: Dynamic routing, useNavigate, and useParams\n06:10 PM - 06:30 PM: Hands-on practice adding multi-page navigation\n\nDay 4:\n05:00 PM - 05:35 PM: Understanding Redux Toolkit and global state architecture\n05:35 PM - 06:15 PM: Creating slices, actions, and configuring the store\n06:15 PM - 06:30 PM: Hands-on practice connecting a component to Redux state\n\nDay 5:\n05:00 PM - 05:40 PM: Advanced Redux data flow and asynchronous thunks\n05:40 PM - 06:15 PM: Mini project combining Hooks, Routing, and Redux\n06:15 PM - 06:30 PM: Final revision of all topics and Q&A prep",
  "previewId": "ebbd13e3-2c5e-4467-ab4a-974f0f7e2651"
}
```

Plans in MongoDB before the previews: 0, after two previews: 0.

## Confirm the preview

`POST /api/plans/confirm` gave 201 (expected 201)

Request:

```json
{
  "goalId": "6b302ab244a9c77043c602c7",
  "days": 5,
  "availableHours": 7.5,
  "goalVersion": "2026-12-26T20:59:30.138Z",
  "generatedPlan": "Day 1:\n05:00 PM - 05:30 PM: Introduction to React Hooks and useState\n05:30 PM - 06:15 PM: Deep dive into useEffect and dependency arrays\n06:15 PM - 06:30 PM: Hands-on practice building a simple counter and toggle component\n\nDay 2:\n05:00 PM - 05:40 PM: Exploring custom hooks and useRef\n05:40 PM - 06:15 PM: Hands-on practice creating a custom input hook\n06:15 PM - 06:30 PM: Day 2 review of Hooks concepts\n\nDay 3:\n05:00 PM - 05:30 PM: Introduction to React Router and setup\n05:30 PM - 06:10 PM: Dynamic routing, useNavigate, and useParams\n06:10 PM - 06:30 PM: Hands-on practice adding multi-page navigation\n\nDay 4:\n05:00 PM - 05:35 PM: Understanding Redux Toolkit and global state architecture\n05:35 PM - 06:15 PM: Creating slices, actions, and configuring the store\n06:15 PM - 06:30 PM: Hands-on practice connecting a component to Redux state\n\nDay 5:\n05:00 PM - 05:40 PM: Advanced Redux data flow and asynchronous thunks\n05:40 PM - 06:15 PM: Mini project combining Hooks, Routing, and Redux\n06:15 PM - 06:30 PM: Final revision of all topics and Q&A prep",
  "previewId": "ebbd13e3-2c5e-4467-ab4a-974f0f7e2651"
}
```

Response:

```json
{
  "goalId": "6b302ab244a9c77043c602c7",
  "title": "AI plan: React",
  "generatedPlan": "Day 1:\n05:00 PM - 05:30 PM: Introduction to React Hooks and useState\n05:30 PM - 06:15 PM: Deep dive into useEffect and dependency arrays\n06:15 PM - 06:30 PM: Hands-on practice building a simple counter and toggle component\n\nDay 2:\n05:00 PM - 05:40 PM: Exploring custom hooks and useRef\n05:40 PM - 06:15 PM: Hands-on practice creating a custom input hook\n06:15 PM - 06:30 PM: Day 2 review of Hooks concepts\n\nDay 3:\n05:00 PM - 05:30 PM: Introduction to React Router and setup\n05:30 PM - 06:10 PM: Dynamic routing, useNavigate, and useParams\n06:10 PM - 06:30 PM: Hands-on practice adding multi-page navigation\n\nDay 4:\n05:00 PM - 05:35 PM: Understanding Redux Toolkit and global state architecture\n05:35 PM - 06:15 PM: Creating slices, actions, and configuring the store\n06:15 PM - 06:30 PM: Hands-on practice connecting a component to Redux state\n\nDay 5:\n05:00 PM - 05:40 PM: Advanced Redux data flow and asynchronous thunks\n05:40 PM - 06:15 PM: Mini project combining Hooks, Routing, and Redux\n06:15 PM - 06:30 PM: Final revision of all topics and Q&A prep",
  "source": "ai",
  "previewId": "ebbd13e3-2c5e-4467-ab4a-974f0f7e2651",
  "_id": "6b302ab544a9c77043c602c8",
  "createdAt": "2026-12-26T20:59:33.780Z",
  "updatedAt": "2026-12-26T20:59:33.780Z",
  "__v": 0
}
```

Plans in MongoDB after confirming: 1.

## Confirm the same preview again

`POST /api/plans/confirm` gave 409 (expected 409)

Request:

```json
{
  "goalId": "6b302ab244a9c77043c602c7",
  "days": 5,
  "availableHours": 7.5,
  "goalVersion": "2026-12-26T20:59:30.138Z",
  "generatedPlan": "Day 1:\n05:00 PM - 05:30 PM: Introduction to React Hooks and useState\n05:30 PM - 06:15 PM: Deep dive into useEffect and dependency arrays\n06:15 PM - 06:30 PM: Hands-on practice building a simple counter and toggle component\n\nDay 2:\n05:00 PM - 05:40 PM: Exploring custom hooks and useRef\n05:40 PM - 06:15 PM: Hands-on practice creating a custom input hook\n06:15 PM - 06:30 PM: Day 2 review of Hooks concepts\n\nDay 3:\n05:00 PM - 05:30 PM: Introduction to React Router and setup\n05:30 PM - 06:10 PM: Dynamic routing, useNavigate, and useParams\n06:10 PM - 06:30 PM: Hands-on practice adding multi-page navigation\n\nDay 4:\n05:00 PM - 05:35 PM: Understanding Redux Toolkit and global state architecture\n05:35 PM - 06:15 PM: Creating slices, actions, and configuring the store\n06:15 PM - 06:30 PM: Hands-on practice connecting a component to Redux state\n\nDay 5:\n05:00 PM - 05:40 PM: Advanced Redux data flow and asynchronous thunks\n05:40 PM - 06:15 PM: Mini project combining Hooks, Routing, and Redux\n06:15 PM - 06:30 PM: Final revision of all topics and Q&A prep",
  "previewId": "ebbd13e3-2c5e-4467-ab4a-974f0f7e2651"
}
```

Response:

```json
{
  "error": "This preview is already saved."
}
```

## Edit the goal

`PUT /api/goals/6b302ab244a9c77043c602c7` gave 200 (expected 200)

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
  "_id": "6b302ab244a9c77043c602c7",
  "subject": "React",
  "topics": [
    "Hooks",
    "Routing",
    "Redux"
  ],
  "deadline": "2026-12-30T00:00:00.000Z",
  "hoursPerDay": 2,
  "proficiency": "Beginner",
  "createdAt": "2026-12-26T20:59:30.138Z",
  "updatedAt": "2026-12-26T20:59:33.865Z",
  "__v": 0
}
```

## Confirm with the old goal version

`POST /api/plans/confirm` gave 409 (expected 409)

Request:

```json
{
  "goalId": "6b302ab244a9c77043c602c7",
  "days": 5,
  "availableHours": 7.5,
  "goalVersion": "2026-12-26T20:59:30.138Z",
  "generatedPlan": "Day 1:\n05:00 PM - 05:30 PM: Introduction to React Hooks and useState\n05:30 PM - 06:15 PM: Deep dive into useEffect and dependency arrays\n06:15 PM - 06:30 PM: Hands-on practice building a simple counter and toggle component\n\nDay 2:\n05:00 PM - 05:40 PM: Exploring custom hooks and useRef\n05:40 PM - 06:15 PM: Hands-on practice creating a custom input hook\n06:15 PM - 06:30 PM: Day 2 review of Hooks concepts\n\nDay 3:\n05:00 PM - 05:30 PM: Introduction to React Router and setup\n05:30 PM - 06:10 PM: Dynamic routing, useNavigate, and useParams\n06:10 PM - 06:30 PM: Hands-on practice adding multi-page navigation\n\nDay 4:\n05:00 PM - 05:35 PM: Understanding Redux Toolkit and global state architecture\n05:35 PM - 06:15 PM: Creating slices, actions, and configuring the store\n06:15 PM - 06:30 PM: Hands-on practice connecting a component to Redux state\n\nDay 5:\n05:00 PM - 05:40 PM: Advanced Redux data flow and asynchronous thunks\n05:40 PM - 06:15 PM: Mini project combining Hooks, Routing, and Redux\n06:15 PM - 06:30 PM: Final revision of all topics and Q&A prep"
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
  "_id": "6b302ab544a9c77043c602ca",
  "createdAt": "2026-12-26T20:59:33.884Z",
  "updatedAt": "2026-12-26T20:59:33.884Z",
  "__v": 0
}
```

## Preview for the past deadline

`POST /api/plans/preview` gave 400 (expected 400)

Request:

```json
{
  "goalId": "6b302ab544a9c77043c602ca"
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
  "_id": "6b302ab544a9c77043c602cb",
  "createdAt": "2026-12-26T20:59:33.901Z",
  "updatedAt": "2026-12-26T20:59:33.901Z",
  "__v": 0
}
```

## Preview for 31 days

`POST /api/plans/preview` gave 400 (expected 400)

Request:

```json
{
  "goalId": "6b302ab544a9c77043c602cb"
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
