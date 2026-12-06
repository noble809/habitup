# HabitUp

Small habits. Big glow-up. A habit tracker for students and young adults.
See [docs/project.md](docs/project.md) and [docs/design.md](docs/design.md).

## Getting started

1. `npm install`
2. Start Supabase, either:
   - **Local** (needs Docker): `npx supabase start`, then `npx supabase db reset` to apply migrations + seed.
     Demo logins: `billy@habitup.test` / `habitup123` (also maya, jonah, aisha).
   - **Hosted**: create a project, then `npx supabase link` and `npx supabase db push`.
3. `cp .env.example .env.local` and fill in `NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   (`npx supabase status` prints them for local).
4. `npm run dev` → http://localhost:3000

Google sign-in: enable it in Supabase (Auth → Providers → Google) with the redirect URL `/auth/callback`.

## Checks

```bash
npm run lint && npm run typecheck && npm test && npm run build
npx supabase test db   # RLS privacy tests (needs local Supabase)
```
