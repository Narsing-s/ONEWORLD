# ONEWORLD Architecture

## Product boundary

ONEWORLD is a universal everyday assistant. The initial release is a responsive web MVP; the Android client will follow using Expo / React Native. Existing repositories and applications are out of scope and must not be modified.

## System layers

1. Clients: Next.js web and Expo Android.
2. Experience layer: accessible components, navigation, localization and session state.
3. API boundary: authenticated server routes, input validation, rate limiting and authorization.
4. Domain modules: assistant, profile, tasks, reminders, vault, learning, career, expenses and community.
5. Data layer: PostgreSQL, private object storage and auditable migrations.
6. Integrations: AI provider adapter, notifications and optional third-party services.

## AI request lifecycle

1. Receive user intent from an authenticated client.
2. Validate session, payload size, rate limits and user permissions.
3. Classify intent and select an allow-listed capability.
4. Request model output through a server-only provider adapter.
5. Validate structured tool arguments against schemas.
6. Require explicit confirmation for consequential actions.
7. Execute only authorized operations and record a minimal audit event.
8. Return a user-readable result.

Never execute arbitrary model-generated code or SQL. Never expose provider secrets or database service-role credentials to clients.

## Privacy and security

- Use Row Level Security for every user-owned database table.
- Keep private documents in non-public storage buckets.
- Use short-lived signed URLs for authorized file access.
- Collect only data required for a feature.
- Provide export and deletion workflows.
- Keep sensitive actions behind explicit confirmation.
- Add abuse prevention, quotas and rate limiting before public launch.
- Do not log raw document contents, secrets or unnecessary personal data.

## Mobile and web strategy

Keep domain rules and API contracts platform-neutral. The web and Android clients should share types and design tokens, while using platform-appropriate navigation, accessibility and secure storage.

## Authentication and private data foundation

Supabase SSR helpers, email sign-up/sign-in, confirmation callback and session-refresh middleware are included. The initial SQL migration defines profiles, tasks, expenses and document metadata with Row Level Security ownership policies. These capabilities remain inactive until the operator configures the public Supabase URL/key, configures allowed redirect URLs, and applies the migration. The current task, expense and vault UI remains browser-local; it does not sync automatically to these tables.

## Current local-first module prototypes

The web UI currently includes browser-local task tracking, manual expense entries and a document metadata index. These use browser local storage on the current device only. They are prototypes, not account-backed services: they do not sync across devices, provide encrypted document storage, connect to banks, or schedule notifications. Users should not enter sensitive identity or financial account details. The Smart Vault index stores document titles and categories only; it does not upload files.

## MVP boundaries

The current web app is a UI foundation with a server-side AI adapter and local-first module prototypes. Live AI requires deployment secrets. It does not yet provide authenticated persistent accounts, cross-device sync, secure document storage, financial connectivity or emergency dispatch. Those capabilities must be implemented and security-reviewed before being advertised as operational.
