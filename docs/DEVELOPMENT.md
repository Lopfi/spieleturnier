# Development

## Requirements

- Node.js 22.17 or newer, or Bun 1.2 or newer

## Commands

| Task | npm | Bun |
| --- | --- | --- |
| Install | `npm install` | `bun install` |
| Dev server with hot reload | `npm run dev` | `bun run dev:bun` |
| Production build | `npm run build` | `bun run build:bun` |
| Start the build | `npm start` | `bun run start:bun` |
| Type check | `npm run check` | `bun run check` |
| Tests | `npm test` | `bun run test` |

The dev server uses `data/turnier.db` too. To try things without touching your real data, start it with a different database:

```bash
DATABASE_PATH=data/dev.db npm run dev
```

## Project layout

```
src/
  app.css, app.html        global styles and page shell
  lib/
    rules.ts               scoring and tournament logic (pure functions, tested)
    rules.test.ts          tests for rules.ts
    types.ts               shared types
    tournament.svelte.ts   open tournament: commit, undo, sync between devices
    components/            Svelte components
    server/db.ts           SQLite access
    server/validate.ts     input validation for the API
  routes/
    +page.svelte           start page with the list of tournaments
    spieler/, spiele/      player and game libraries
    turnier/[id]/          dashboard, round entry ("spielen") and setup
    api/                   JSON API
```

## Conventions

- Svelte 5 with runes (`$state`, `$derived`, `$props`).
- Scoring logic belongs in `rules.ts`, not in components, so it stays testable. Add a test for every rule change.
- Change tournament data only through `t.commit(...)`, so undo and syncing keep working.
- New fields in stored JSON must be optional or get a default when loaded (`emptyData()`, `emptyGame()`), because old tournaments don't have them.
- The server validates every write in `lib/server/validate.ts`. Extend it when you add fields.

## Releasing with Docker

```bash
docker build -t spieleturnier .
docker run -p 3000:3000 -v spieleturnier:/data spieleturnier
```
