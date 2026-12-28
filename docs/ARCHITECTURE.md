# Architecture

Spieleturnier is a SvelteKit app that runs as a single Node.js (or Bun) process and stores everything in one SQLite file. It is built to run on a laptop at a games night, with several phones and tablets connected over the local network.

## Overview

```
Browser (Svelte 5)                         Server (SvelteKit, adapter-node)
┌──────────────────────────┐   JSON API    ┌──────────────────────────────┐
│ routes/*                 │ ────────────▶ │ routes/api/*                 │
│ lib/tournament.svelte.ts │ ◀──────────── │ lib/server/validate.ts       │
│ lib/rules.ts (scoring)   │   polling     │ lib/server/db.ts ── SQLite   │
└──────────────────────────┘               └──────────────────────────────┘
```

- **All scoring runs on the client** in `src/lib/rules.ts`. It is a set of pure functions over the tournament data, so it is easy to test (`src/lib/rules.test.ts`).
- **The server stores and validates** data. It never computes scores, except for the leader shown on the start page.
- **Each tournament is one JSON document** (`TournamentData` in `src/lib/types.ts`), saved as a whole with a revision number.

## Data model

| Table | Content |
| --- | --- |
| `players` | Player library: name, picture, archived flag |
| `teams` | Team library: name, colour index, picture, usual players (JSON list of player ids) |
| `games` | Game library: name and settings (JSON) |
| `tournaments` | Name, revision, creation date and the tournament data (JSON) |

Deleting players, teams or games only archives them, so old tournaments keep their names. Missing columns from older databases are added when the database is opened (`db()` in `src/lib/server/db.ts`).

A tournament (`TournamentData`) contains:

- `roster`: the players taking part, each optionally in a team
- `teams`: team name, colour index, size, picture, and the id of the library team it came from
- `picture`: the tournament's picture
- `matches`: the games of the tournament. A match is one game, or two games played in parallel (`mode: 'split'`). It holds one result per round, plus a snapshot of the game settings taken when the first result is saved, so later changes to a game don't rewrite old tournaments.
- `order`: fixed order, or a wheel of fortune that picks the next game

## Syncing between devices

`src/lib/tournament.svelte.ts` holds the open tournament in the browser.

1. Every change goes through `commit()`, which applies it locally, keeps an undo step and saves it with `PUT /api/tournaments/:id`, sending the last known revision.
2. The server saves only if the revision still matches (optimistic locking). Otherwise it answers `409` with the current state, and the client takes over that state.
3. Every 3 seconds each open page asks `GET /api/tournaments/:id?rev=n`. The server answers `204` when nothing changed, and the full state otherwise.

## Scoring

See "How scoring works" in the [README](../README.md). The main functions in `rules.ts`:

| Function | Purpose |
| --- | --- |
| `board()` | Ranking of one game across all its rounds |
| `matchPoints()` | Points per team and player for one match |
| `standings()` | Overall standings, including tie-breaker results |
| `drawSides()` | Random, balanced split of players into two parallel games |
| `tiedAtTop()` | Who is tied for first place once all games are played |

## Pictures

A picture is a string (`src/lib/pictures.ts`): `p:<id>` for a premade avatar, an `https://` link, or a `data:image/…` URL for an upload. Uploads are cropped and scaled down in the browser before they are sent. The server accepts only these three forms (`validPicture()`), so nothing else ends up in an `<img src>`. `components/PictureDialog.svelte` is the one picture chooser of the app; `choosePicture()` in `lib/picker.svelte.ts` opens it from anywhere.

## Settings and translations

Device settings (`lib/settings.svelte.ts`) live in a `prefs` cookie. `hooks.server.ts` reads it on every request, puts the matching texts into `event.locals.m` for server error messages, and writes the attributes `lang`, `data-theme`, `data-accent`, `data-size` and `data-motion` onto `<html>`, which `app.css` reacts to. The root layout copies the settings into the `prefs` state before rendering, so pages render in the right language on the server too.

Texts live in `lib/i18n/`. Components call `L()`, which returns the texts of the current language and is reactive, so changing the language updates the page right away.

Old German URLs (`/turnier/…`, `/spieler`, `/spiele`) redirect to the English ones.

## Runtimes

`src/lib/server/db.ts` uses `node:sqlite` under Node.js and `bun:sqlite` under Bun. It loads the driver dynamically, so the bundler doesn't try to resolve the one that isn't available.
