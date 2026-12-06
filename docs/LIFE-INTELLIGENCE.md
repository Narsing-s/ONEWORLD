# ONEWORLD Life Intelligence

## What this milestone adds

The `POST /api/life-plan` endpoint turns a plain-language goal into a structured, readable plan. It returns:
- A short title and summary.
- Three to eight steps with estimated durations.
- Up to four optional proposed actions from a small allow-list: `create_task`, `set_reminder`, and `save_note`.

The endpoint is deliberately a **planner, not an executor**. In the dashboard, the user can explicitly confirm supported `create_task` proposals to add them to the local My Life list, or `save_note` proposals to add a title to the local Smart Vault metadata index. These local actions use a browser confirmation dialog. `set_reminder` remains a non-executable suggestion until a real notification service is connected. Proposed actions are suggestions only. They are not written to a database, scheduled, sent to another person, or applied to an account. A future task/reminder service must authenticate the user, validate ownership and permissions, show the exact action, and obtain explicit confirmation before execution.

## API

`POST /api/life-plan`

Request:

```json
{ "goal": "Help me organize tomorrow around work and interview preparation", "language": "English" }
```

Successful response:

```json
{
  "plan": {
    "title": "A balanced plan for tomorrow",
    "summary": "Keep the workday focused and protect a short interview-prep block.",
    "steps": [
      { "title": "Choose the top priorities", "detail": "Write down the three outcomes that matter most.", "durationMinutes": 15 }
    ],
    "proposedActions": [
      { "type": "create_task", "title": "Prepare interview topics", "detail": "Review the role requirements and select three topics.", "requiresConfirmation": true }
    ]
  },
  "notice": "Suggestions only. Nothing has been saved or scheduled."
}
```

The example is illustrative; real output depends on the configured model. Invalid or incomplete model output is rejected rather than trusted. The response is non-cacheable.

## Configuration

Use the server-side `AI_API_KEY`, `AI_PROVIDER`, `AI_BASE_URL`, and `AI_MODEL` environment variables documented in `.env.example`. Never prefix secrets with `NEXT_PUBLIC_`.

## Production requirements still outstanding

- Add persistent, distributed rate limiting (the current endpoint does not claim to provide it).
- Add authentication and per-user quotas before exposing personal plans to multiple users.
- Add database-backed tasks/reminders only with row-level security and explicit confirmation flows.
- Add schema validation tests, abuse testing, observability and provider cost limits.
- Do not store planning prompts or outputs by default; add opt-in history, export and deletion controls before persistence.
