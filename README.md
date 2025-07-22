# AI Site Builder POC

Minimal Next.js POC for a Wix-like, AI-assisted site builder.

## Quick start

```bash
pnpm install   # or npm/yarn
pnpm dev
```

- Open http://localhost:3000
- Left pane: JSON editor
- Right pane: live preview iframe

## What’s inside

- **`/app`** – Next.js app router pages & API routes
- **`/components/blocks`** – Block library (Hero, Features, Contact)
- **`/components/schemas`** – Zod schemas for each block
- **`/packages/core`** – Framework-agnostic types & utils
- **`/app/api/generate/*`** – Mock AI endpoints (replace with real LLM calls)

## Publish static

```bash
pnpm build && pnpm export
```

Builds to `/out` so you can host on any static host.

## Next steps
- Replace mock endpoints with your AI orchestrator.
- Add more blocks & themes.
- Drag/drop block canvas instead of JSON textarea.
- Auth & DB persistence (Supabase).
