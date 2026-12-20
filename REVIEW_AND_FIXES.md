# Bible by Clover — corrections applied

## Corrections

- Added a profile state to the authentication context and load it from `public.profiles` after session restoration.
- Added a recovery-mode flow for Supabase password reset links, including confirmation and password update.
- Changed profile saving to an upsert, refreshed the Supabase Auth display-name metadata, and exposed the saved profile name in the dashboard and sidebar.
- Extended the profiles migration with an own-row insert policy and a backfill for accounts created before the profile trigger existed.
- Updated the Supabase setup guide with the password recovery redirect requirements.

## Validation status

- All TypeScript/TSX source files passed TypeScript transpilation parsing.
- A full TypeScript typecheck, dependency installation, unit tests, and production build could not be completed because `node_modules` is absent and the package registry was unreachable in this environment.
- Supabase authentication and database behavior still require a configured Supabase project and real end-to-end testing.

## Required setup

1. Copy `.env.example` to `.env.local`.
2. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
3. Apply `supabase/migrations/202612200001_profiles_preferences.sql` in the Supabase SQL editor.
4. Add the local and production `/auth` URLs to Supabase Auth redirect allow-list.
5. Test sign-up, email confirmation, sign-in, profile update, password recovery, and sign-out.
