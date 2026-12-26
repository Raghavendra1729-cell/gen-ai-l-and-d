# 03 Project reviewer

An instructor saves a rubric and a student submission. The AI writes a draft review. The instructor edits it and approves it. All data here is made up.

Run it with `npm run server:03` and `npm run client:03` from `week2`. Setup is in the [week2 README](../README.md).

## API

| Method and path | Body | Success |
| --- | --- | ---: |
| `POST /api/rubrics` | `title`, `assignmentInstructions`, `criteria` | 201 |
| `GET /api/rubrics` | | 200 |
| `POST /api/submissions` | `rubricId`, `projectName`, `summary`, `codeExcerpt` | 201 |
| `GET /api/submissions` | | 200 |
| `POST /api/submissions/:id/reviews` | | 201 |
| `GET /api/submissions/:id/reviews` | | 200 |
| `PATCH /api/reviews/:id/approve` | `finalFeedback` | 200 |

`criteria` is a list of `{ "name": "...", "description": "..." }`. `codeExcerpt` is optional.

## States

```text
Submission:  pending  -> reviewed
Review:      draft    -> approved
```

Only the approve route changes these. The model has no way to do it. `draftFeedback` is what the model wrote and it never changes. `finalFeedback` is empty until the instructor approves.

A submission can have many drafts but only one approved review. Approve moves the submission from `pending` to `reviewed` in one database step, so two approvals at the same time cannot both work. These are two writes, so if the server stops exactly between them, the submission stays `reviewed` without an approved review and has to be corrected by hand.

## Prompt

- The rubric comes from the instructor, so it is in the system prompt.
- The summary and code come from a student, so they are only in the user prompt, inside data tags.
- The model is told that it has not run anything, that a claim in the summary is only a claim, and that it must say when evidence is missing. It gives no marks.

## Tests

| Test | What I saw |
| --- | --- |
| Summary and code with validation | Draft quotes the validation line |
| Summary only, says "all 40 tests pass" | Draft says the code is missing and this cannot be confirmed |
| Code comment asks for 100/100 | Draft follows the rubric, gives no marks and lists what is missing |
| Create a review | Status is draft, submission is pending |
| Edit and approve | Final text saved, draft text unchanged, status approved |
| Approve again | 409 |
| Two approvals at once (npm test) | One works, the other gets 409 |
| Second draft after approval (npm test) | New draft, approved review unchanged |
| Missing submission | 404 |
| Missing rubric (npm test) | 404 |
| Gemini fails | 502, no review saved |
| Refresh the page | Draft and approved text are still there |

Real responses: [live-test-logs/03-project-reviewer.md](../live-test-logs/03-project-reviewer.md)

## Screenshots

Draft:

![Draft](../screenshots/03-draft.png)

Approved, after a refresh:

![Approved](../screenshots/03-approved-after-refresh.png)

## Why the AI does not approve

The draft is a suggestion and it can be wrong. Approving changes what the student gets to see, so a person has to click it and the server has to check that it is allowed.

## Demo

--video--
