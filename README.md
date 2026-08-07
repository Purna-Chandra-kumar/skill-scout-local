# SkillLink AI

AI-powered hyperlocal service marketplace — find and book verified electricians, plumbers, carpenters, painters and cleaners near you, with AI matching on distance, price, rating and availability.

## Tech stack

- React 19 + TanStack Start (SSR) + Vite 7
- Tailwind CSS v4
- Postgres + auth + storage (Supabase)
- Recharts for analytics, Framer Motion for animation

## Features

- Email/password auth with verification and role-based access (Customer / Worker)
- Customer dashboard: worker discovery, instant search, booking, payments, reviews, chat
- Worker dashboard: analytics, job management, earnings charts, reviews, settings
- AI assistant, job cost estimation, worker recommendation and review sentiment models

## Development

Requires Node.js 20+ (or Bun).

```sh
npm install
npm run dev
```

The app runs at http://localhost:8080.

## Build

```sh
npm run build
npm run start
```

## Environment

Copy the required variables into `.env`:

```sh
VITE_SUPABASE_URL=
VITE_SUPABASE_PUBLISHABLE_KEY=
VITE_SUPABASE_PROJECT_ID=
```

## License

Private project. All rights reserved.
