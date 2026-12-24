# Setup after these fixes

1. `npm ci && npm run dev` (tests: `npx bun test`).
2. Server environment variables for the AI features: `OPENAI_API_KEY` (or `AI_GATEWAY_API_KEY`; optional `AI_GATEWAY_BASE_URL`, `AI_MODEL`).
3. Apply `supabase/migrations/20261223000000_authorization_hardening.sql` to your database (Supabase SQL editor). Back up first.
4. Vercel: redeploy, and clear any "Output Directory" override in Project Settings.

## Which Supabase project?
`.env` points to `jlipzsezdaawdpxubeic` (changed by an earlier commit); the code fallbacks point to
`szxvdvqflepwpkeprlmd`. `.env` was left unchanged. To move to your own project, update the Supabase
values in `.env` and on Vercel, run `supabase/migrations/*`, then
`DATABASE_MIGRATION_URL=<connection string> npx drizzle-kit migrate` for location search.
Existing users and data do not move automatically.
