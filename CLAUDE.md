# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run setup      # Install deps, generate Prisma client, run migrations
npm run dev        # Start dev server (http://localhost:3000) with Turbopack
npm run build      # Production build
npm run lint       # Run ESLint
npm run test       # Run Vitest test suite
npm run db:reset   # Reset SQLite database
```

To run a single test file: `npx vitest run src/components/__tests__/SomeComponent.test.tsx`

## Environment

- Copy `.env.example` to `.env` and set `ANTHROPIC_API_KEY`. Without it, AI routes return static placeholder code instead of generated output.
- SQLite database lives at `prisma/dev.db` (auto-created on setup).
- `node-compat.cjs` is a Node.js 25+ compatibility shim that removes `localStorage`/`sessionStorage` globals on the server to prevent SSR errors — do not remove it.

## Architecture

### Request Flow

User types in chat → `ChatContext` (via `useChat` from `@ai-sdk/react`) → `POST /api/chat` → Claude API (streaming, with tools) → tool calls mutate `VirtualFileSystem` → streamed response updates client state → `PreviewFrame` re-renders the live component.

### Virtual File System (VFS)

`src/lib/file-system.ts` — all component files live in-memory. No files are written to disk. The AI operates on this VFS via two tools exposed in `src/app/api/chat/route.ts`:

- **`str_replace_editor`** (`src/lib/tools/str-replace.ts`) — edits files by replacing substrings
- **`file_manager`** (`src/lib/tools/file-manager.ts`) — creates, deletes, renames files/dirs

### State Management

Two React contexts handle all shared state:
- `src/lib/contexts/chat-context.tsx` — chat messages and AI streaming
- `src/lib/contexts/file-system-context.tsx` — VFS state and selected file

### AI System Prompt

`src/lib/prompts/generation.tsx` defines what Claude generates. Key constraints: always create `/App.jsx` as entrypoint, use Tailwind CSS (no inline styles), use `@/` import alias for internal files, no HTML files.

### Authentication & Persistence

- JWT sessions via `jose` (7-day expiry, httpOnly cookies). Logic in `src/lib/auth.ts`.
- Authenticated users: projects saved to SQLite (Prisma). Messages and VFS state are serialized to JSON columns.
- Anonymous users: work tracked in localStorage via `src/lib/anon-work-tracker.ts`.
- Server actions for DB ops live in `src/actions/`.

### Path Alias

`@/*` maps to `src/*` — use this for all internal imports.
