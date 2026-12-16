# MAHSOUB | محسوب
**Your money. Your rights. Your protection.** — PWA for young consumers and students in Kuwait.

React + TypeScript + Tailwind · Supabase (auth + DB) · OpenRouter (AI, via serverless proxy) · Leaflet/OpenStreetMap · Vercel.

> Tracking, protection, payments and compensation are **simulated**. AI answers are awareness only, not legal advice.

## Setup
1. Create a free Supabase project, run `supabase/schema.sql` in the SQL editor. (Auth > Providers > Email is on by default; disable "Confirm email" for instant sign-in if you like.)
2. Copy `.env.example` to `.env.local` and fill in values.
3. `npm install && npm run dev` (use `npx vercel dev` to also run `/api/chat` locally).

## Environment variables (set in Vercel > Settings > Environment Variables)
| Name | Where | Notes |
|---|---|---|
| `VITE_SUPABASE_URL` | client | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | client | anon key (safe; protected by RLS) |
| `OPENROUTER_API_KEY` | server only | never exposed to browser |
| `OPENROUTER_MODEL` | server only | optional, defaults to `openrouter/free` |

## Deploy
Push to GitHub, import the repo in Vercel (framework: Vite), add the variables, deploy.
The supplied MAHSOUB artwork is installed in `public/logo.png` and the PWA PNG icons.

Demo mode and the free Academy work without Supabase (data stored on-device). AI chat requires a working OpenRouter key; the rest of the demo can run without it. Do not enter sensitive information into demo flows. Before a production launch, add server-side AI abuse controls and verify legal content, RLS and entitlements.
