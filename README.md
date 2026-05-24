# Summer Pixel Fitness Challenge

A retro-styled Next.js challenge tracker where friends pick a pixel runner, submit weekly weigh-ins with proof photos, and compete on a BMI-drop race leaderboard.

## Stack

- Next.js App Router
- Supabase for production data + image storage
- Local JSON + local file uploads fallback for demo/dev use without Supabase
- Vitest + Testing Library

## Run locally

```bash
npm install
npm run dev
```

If you do not add Supabase environment variables, the app runs in `local-demo` mode and stores data in `data/local-db.json` with proof images under `public/uploads/`.

## Supabase setup

1. Copy `.env.example` to `.env.local`.
2. Fill in your Supabase URL, anon key, service role key, and bucket name.
3. Run [`supabase/schema.sql`](./supabase/schema.sql) in your Supabase SQL editor.
4. Create a public storage bucket matching `SUPABASE_BUCKET`.

## Scripts

- `npm run dev`
- `npm run build`
- `npm run start`
- `npm run test`
