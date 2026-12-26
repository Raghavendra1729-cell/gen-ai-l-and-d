# 01 Study plan

A student saves a goal with a deadline and daily hours. The app makes a day-wise plan as a preview. It is saved only when the student clicks save.

Run it with `npm run server:01` and `npm run client:01` from `week2`. Setup is in the [week2 README](../README.md).

## API

| Method and path | What it does | Success |
| --- | --- | ---: |
| `GET /api/goals` | list goals | 200 |
| `POST /api/goals` | create a goal | 201 |
| `PUT /api/goals/:id` | edit a goal | 200 |
| `DELETE /api/goals/:id` | delete a goal | 204 |
| `POST /api/plans/preview` | make a plan, save nothing | 200 |
| `POST /api/plans/confirm` | save the approved text | 201 |
| `GET /api/plans` | list saved plans | 200 |
| `DELETE /api/plans/:id` | delete a plan | 204 |

Preview:

```json
{ "goalId": "<goal id>" }
```

```json
{
  "goalId": "<goal id>",
  "days": 5,
  "availableHours": 7.5,
  "goalVersion": "<updatedAt of the goal>",
  "generatedPlan": "Day 1: ...",
  "previewId": "<uuid>"
}
```

Confirm:

```json
{
  "goalId": "<goal id>",
  "goalVersion": "<from the preview>",
  "generatedPlan": "<text the student approved>",
  "previewId": "<from the preview>",
  "days": 5
}
```

`previewId` and `days` are optional. `previewId` is the bonus part. `days` lets the server see that a preview was made yesterday.

## How it works

1. The client sends only the goal ID. Hours, topics and deadline are read from MongoDB.
2. `services/schedule.js` counts the days on the UTC calendar. Today and the deadline both count. Past deadlines and plans over 30 days stop here, before Gemini is called.
3. Gemini writes the plan and it goes back to React. Nothing is saved.
4. The student can edit the text and save it. Confirm does not call Gemini again.
5. Confirm compares `goalVersion` with the goal now. If the goal was edited after the preview, it returns 409. It also counts the days again, so a preview from yesterday gives 409 too.
6. A unique index on `previewId` stops the same preview from being saved twice, even with two clicks at the same moment.

A saved plan has `source: "ai"`. It means the draft came from the AI. The student may have changed the text.

## Tests

| Test | What I saw |
| --- | --- |
| Deadline in four days, 1.5 hours a day | 5 days, 7.5 hours |
| Deadline today | 1 day |
| Deadline in the past, or 31 days | 400, Gemini not called |
| Client sends its own hours (npm test) | Ignored, the saved hours are used |
| Preview and regenerate | No plan in the database |
| Confirm | One plan with the right goal ID |
| Confirm the same preview again | 409, still one plan |
| Goal edited after the preview | 409 |
| Number of days changed since the preview (npm test) | 409 |
| Invalid ID, unknown ID | 400, 404 |
| Blank text | 400 |
| Text over 50,000 characters (npm test) | 400 |
| Gemini fails | 502, nothing saved |
| Empty or cut off answer (npm test) | 502, nothing saved |

Real responses: [live-test-logs/01-study-plan.md](../live-test-logs/01-study-plan.md)

## Screenshots

Preview, not saved yet:

![Preview](../screenshots/01-preview.png)

After saving:

![Saved](../screenshots/01-saved.png)

## Why the day limit is not in the prompt

If I only wrote "do not plan more than 30 days" in the prompt, the model could still do it, and I would pay for the call. In JavaScript the rule always holds and can be tested without Gemini.

## Demo

--video--
