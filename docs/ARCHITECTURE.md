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

## MVP boundaries

The current web app is a UI foundation with a local demo conversation. It does not claim to provide live AI, persistent accounts, document storage, financial connectivity or emergency dispatch. Those capabilities must be implemented and security-reviewed before being advertised as operational.
