# ONEWORLD

**One app. Everyday possibilities.**

ONEWORLD is a free-first, AI-powered everyday assistant for the web and Android. It aims to help people organize daily life, learn, work, manage information and find useful services through one accessible experience.

## Product principles
- Useful to people with different ages, abilities and levels of technical confidence.
- Telugu and English first, with an architecture ready for more languages.
- Free essential features, with optional premium capabilities later.
- Privacy-first: private data stays private; AI actions require appropriate permission and confirmation.
- Modular development so each feature can evolve independently.

## Initial milestone
The first milestone establishes the responsive web experience, design system, assistant interface, accessible navigation and safe integration boundaries. AI provider credentials must only be configured on the server; never place secrets in browser or mobile code.

## Planned architecture
- apps/web — Next.js web application
- apps/mobile — Expo / React Native Android application (planned)
- packages/ui — shared design system (planned)
- packages/core — shared domain logic and types (planned)
- backend — database migrations and server functions (planned)
- docs — architecture, security and product documentation

## Account setup

See [docs/SETUP-AUTH.md](docs/SETUP-AUTH.md) for Supabase email authentication, redirect configuration and the RLS migration. The account screen displays setup guidance until the public Supabase URL and anon/publishable key are configured. Never commit service-role keys.

## Local development
npm install
npm run dev

Copy .env.example to .env.local when configuring integrations. The app should remain usable in demo mode without secrets.

## Security
Do not commit API keys, service-role keys, passwords, access tokens, private documents or real user data. Apply authentication, authorization and database Row Level Security before enabling persistent personal data.

## Status
Early foundation / MVP development.