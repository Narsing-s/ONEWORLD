# AI integration and safety

## Configure the assistant

Set these values in your local `.env.local` file or deployment environment (never commit real secrets):

- `AI_PROVIDER=openai` (or `openai-compatible`)
- `AI_BASE_URL=https://api.openai.com/v1`
- `AI_MODEL=gpt-4o-mini` (change to a model available to your provider)
- `AI_API_KEY` — a private server-side API key

Restart the development server after changing environment variables. The browser calls only `/api/chat`; provider credentials remain on the server. If no key is configured, the endpoint returns a clear setup message and the rest of the app remains usable.

## Current safeguards

- Request body and message validation, a 2,000-character per-message limit, and a 12-message context window.
- Provider calls have a 25-second timeout and generic upstream errors (provider details and secrets are not returned to the browser).
- A system instruction discourages collection of passwords/one-time codes and false claims of actions or live access.
- The assistant is stateless: this milestone does not persist conversations or create personal memory.

## Before public launch

This endpoint is an MVP integration, not a complete production security boundary. Before exposing it publicly, add authenticated sessions, per-user and per-IP rate limits backed by a shared store, abuse monitoring, spending limits, provider allowlisting, privacy/retention controls, and age-appropriate safeguards. Add Supabase Auth and Row Level Security before storing user profiles, chats, files, or reminders. Do not put secrets in client-side variables or commit them to Git.
