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
  hooks.server.ts          device settings, language, redirects from old URLs
  lib/
    i18n/                  texts: en.ts (reference), de.ts, index.ts (language list)
    settings.svelte.ts     device settings and L(), the current texts
    pictures.ts            avatars, picture validation, upload scaling
    rules.ts               scoring and tournament logic (pure functions, tested)
    rules.test.ts          tests for rules.ts
    types.ts               shared types
    tournament.svelte.ts   open tournament: commit, undo, sync between devices
    components/            Svelte components
    server/db.ts           SQLite access
    server/validate.ts     input validation for the API
  routes/
    +page.svelte           start page with the list of tournaments
    players/, teams/, games/   libraries
    settings/              device settings
    tournament/[id]/       dashboard, round entry (play) and setup
    api/                   JSON API
```

## Conventions

- Svelte 5 with runes (`$state`, `$derived`, `$props`).
- Scoring logic belongs in `rules.ts`, not in components, so it stays testable. Add a test for every rule change.
- Change tournament data only through `t.commit(...)`, so undo and syncing keep working.
- New fields in stored JSON must be optional or get a default when loaded (`emptyData()`, `emptyGame()`), because old tournaments don't have them.
- The server validates every write in `lib/server/validate.ts`. Extend it when you add fields.
- No visible text in components: add it to `lib/i18n/en.ts` and `de.ts` and use `L().section.key`.

## Translations

`src/lib/i18n/en.ts` defines every text. Texts with values are functions, for example `played: (n: number) => …`, so each language can handle plurals and word order itself.

To add a language, for example French:

1. Copy `de.ts` to `fr.ts`, rename the export to `fr` and translate the texts. Typed as `Messages`, the compiler reports missing or misspelled keys. To start with only part of the texts, type it as a partial instead; missing texts then fall back to English.
2. Register it in `LANGUAGES` in `src/lib/i18n/index.ts`: `{ code: 'fr', name: 'Français', locale: 'fr-FR', messages: fr }`.

The language then appears in the settings, and browsers set to French get it by default.

## Releasing with Docker

```bash
docker build -t spieleturnier .
docker run -p 3000:3000 -v spieleturnier:/data spieleturnier
```

Or with Compose, which builds the same image and adds a named volume, a restart policy and a healthcheck:

```bash
docker compose up -d --build
```

`compose.yaml` reads `PORT` (host port, default 3000) and `BODY_SIZE_LIMIT` (default `4M`) from the environment or a `.env` file.
