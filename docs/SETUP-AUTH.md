# ONEWORLD account and private data setup

## Supabase setup

1. Create a Supabase project.
2. In Project Settings → API, copy the project URL and the publishable/anon client key.
3. Add these to the hosting provider's environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Keep any service-role key out of browser variables and out of Git. This app does not need a service-role key for the current email auth flow.
5. In Supabase Authentication → URL Configuration, set the Site URL to the deployed ONEWORLD origin and add `https://YOUR-DOMAIN/auth/callback` to Redirect URLs.
6. Configure email delivery and confirmation settings in Supabase Auth.
7. Apply `supabase/migrations/202612060001_initial_user_data.sql` in the Supabase SQL editor or with the CLI.
8. Redeploy after setting environment variables.

## What is included

- Email/password signup and sign-in through Supabase Auth.
- Email confirmation callback using server-side code exchange.
- Session refresh middleware.
- Initial profiles, tasks, expenses and document metadata tables with Row Level Security.
- User-owned row policies; clients cannot read or write another user's rows through the public anon key.

## Important current limits

- Authentication is a foundation; the existing browser-local task/expense/vault prototype has not yet been migrated to cloud sync.
- The vault table stores metadata only. Do not upload sensitive files until private Storage buckets, file-size/type validation, malware scanning and signed access are implemented.
- Configure Supabase Auth rate limits and CAPTCHA/anti-abuse controls before public signup.
- Enable MFA for privileged/admin accounts before adding admin capabilities.
- Review and test RLS policies in a non-production project before handling real personal data.
- No credentials or secrets are committed in this repository.
