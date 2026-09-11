# AI Site Builder

AI-assisted website builder: describe your business in plain language, sign in
with Google, and get a complete, editable website generated for you.

## How it works

1. **Describe** your website on the landing page (`/`)
2. **Sign in** with Google (Supabase Auth)
3. **Generate** — the editor automatically creates your site from the description
4. **Edit** — chat with the AI to make changes, click sections to edit properties,
   add blocks from the library, manage pages
5. Work is **auto-saved** (Supabase `projects` table, localStorage fallback)

## Setup

```bash
pnpm install
cp .env.local.example .env.local   # add your OPENAI_API_KEY
pnpm dev                            # http://localhost:3000
```

**Demo mode is on by default** — the app runs with a built-in demo user, no
login, and saves to the browser (localStorage). Only `OPENAI_API_KEY` is
needed.

For real accounts, set in `.env.local` (never commit this file):

- `NEXT_PUBLIC_DEMO_MODE=false` — require Google sign-in
- `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` — auth + persistence
- `NEXT_PUBLIC_SITE_URL` — OAuth redirect base URL
- `UNSPLASH_ACCESS_KEY` (optional) — real searched photos in generated sites

Database setup (profiles + projects tables, Google OAuth): see
[docs/SUPABASE_SETUP.md](docs/SUPABASE_SETUP.md).

## Project structure

- **`/app`** – Next.js App Router pages & API routes
  - `/api/generate/blueprint` – main AI generation/edit endpoint (auth required)
- **`/components/blocks`** – Block library (Hero, Gallery, Team, Services, …)
- **`/components/schemas`** – Zod schemas for each block
- **`/contexts`** – Editor state & auth
- **`/packages/core`** – Framework-agnostic types & utilities
- **`/lib`** – Supabase clients & project persistence

## Development

```bash
pnpm dev              # dev server
pnpm build            # production build
pnpm lint             # eslint
pnpm storybook        # component workbench
```

## Roadmap

- Template gallery to start from instead of a blank site
- Targeted AI edits via typed template actions (cheaper/safer than full-project updates)
- Static export / one-click publish of finished sites
