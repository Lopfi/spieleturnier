<div align="center">

# 🏆 Game Tournament

**Run a whole game night from one laptop. Everyone else follows along and enters results on their phone.**

Teams or solo players · several rounds per game · two games in parallel · live podium · tie-breakers · avatars · English & German

[Features](#features) · [Getting started](#getting-started) · [How scoring works](#how-scoring-works) · [Docs](#documentation)

<img src="docs/images/dashboard.png" alt="Tournament dashboard with a podium of four teams, each with a picture, colour and shape" width="860">

</div>

## Features

| | |
| --- | --- |
| 🎲 **Any kind of game** | Finishing order or a number per entrant, one or many rounds, teams or everyone for themselves, or two games side by side. |
| 📊 **Live standings** | A podium and a full ranking that update on every device every few seconds. Ties share a place. |
| ➕ **Flexible on the night** | Add games while the tournament runs, play another round if a game was over too fast, and settle a tie for first with a tie-breaker. |
| 🎡 **Wheel of fortune** | Spin for the next game or to draw teams. Parallel games split teams as evenly as possible. |
| 🖼️ **Pictures everywhere** | Premade avatars, image links or uploads for players, teams and the tournament itself. |
| 👥 **Team library** | Save teams you play with often, with name, colour, picture and usual players. |
| ♿ **Colour-blind friendly** | Every team colour comes with its own shape: circle, square, triangle and more. |
| 🌍 **Your way** | English and German (more are easy to add), light/dark theme, accent colours, larger text, fewer animations. |
| 💾 **One file, no cloud** | Everything lives in a single SQLite file. Works with Node.js or Bun, or in Docker. |

## Screenshots

<table>
  <tr>
    <td width="50%"><img src="docs/images/play.png" alt="Entering a round's results"><br><sub><b>Play:</b> enter a round's results per player or team</sub></td>
    <td width="50%"><img src="docs/images/setup-teams.png" alt="Team setup with pictures, colours and shapes"><br><sub><b>Setup:</b> teams with picture, colour and shape</sub></td>
  </tr>
  <tr>
    <td><img src="docs/images/teams.png" alt="Saved team library"><br><sub><b>Teams:</b> a library of saved teams</sub></td>
    <td><img src="docs/images/picture-dialog.png" alt="Picture chooser with premade avatars"><br><sub><b>Pictures:</b> avatars, links or uploads</sub></td>
  </tr>
  <tr>
    <td><img src="docs/images/dashboard-dark.png" alt="Dashboard in dark mode with mint accent"><br><sub><b>Dark mode</b> with a different accent colour</sub></td>
    <td><img src="docs/images/dashboard-de.png" alt="Dashboard in German"><br><sub><b>Deutsch:</b> switch the language per device</sub></td>
  </tr>
  <tr>
    <td><img src="docs/images/settings.png" alt="Settings page"><br><sub><b>Settings:</b> language, theme, text size and more</sub></td>
    <td align="center">
      <img src="docs/images/phone-dashboard.png" alt="Dashboard on a phone" width="45%">
      <img src="docs/images/phone-play.png" alt="Entering results on a phone" width="45%"><br>
      <sub><b>On the phone:</b> everyone can follow and enter results</sub>
    </td>
  </tr>
</table>

## Getting started

You need [Node.js](https://nodejs.org) 22.17 or newer, or [Bun](https://bun.sh) 1.2 or newer.

```bash
npm install
npm run build
npm start
```

The app then runs at http://localhost:3000. Other devices on the same Wi-Fi open `http://<computer's IP address>:3000`.

### With Bun

```bash
bun install
bun run build:bun
bun run start:bun
```

The app uses Bun's built-in SQLite automatically.

## Data

Everything is stored in `data/turnier.db`. To back it up, stop the app and copy the `data` folder. Databases from earlier versions are upgraded automatically on start.

| Variable | Meaning | Default |
| --- | --- | --- |
| `DATABASE_PATH` | Location of the database | `data/turnier.db` |
| `PORT` | Server port | `3000` |
| `BODY_SIZE_LIMIT` | Largest request the server accepts. Raise it if you upload many team pictures. | `512K` (Docker image: `4M`) |

## Docker

The easiest way is Docker Compose:

```bash
docker compose up -d
```

The app then runs on port 3000 and restarts on its own after a reboot. The database is kept in the `data` volume, so it survives updates. To update, run `git pull` and then `docker compose up -d --build`. To use a different port, start it with `PORT=8080 docker compose up -d` or put `PORT=8080` in a `.env` file next to `compose.yaml`.

Without Compose:

```bash
docker build -t spieleturnier .
docker run -p 3000:3000 -v spieleturnier:/data spieleturnier
```

## Access

The app has no login. Anyone who can reach the address can change and delete everything. Only put it on the internet behind password protection or a VPN.

## How scoring works

1. Each round gets a result: a finishing order or a number per entrant.
2. With several rounds the results are added up. For "finishing order" the places are added and the lowest total leads.
3. The totals are ranked again. Only this ranking earns the points from the game's points table.
4. With two parallel games, each game has its own ranking. The points from both are added up or averaged.

Equal totals share the place and get the same points. If someone played fewer rounds than others, the missing round counts as that round's worst result.

With two rounds, a game can instead award "points in every round": each place in a round earns points from the points table, and the points of all rounds are added up.

When splitting players between two parallel games, the app makes both games as equal in size as possible and splits every team as evenly as possible between them. The games' player limits come first.

Every team colour also has a fixed shape (circle, square, triangle, …), so teams can be told apart without seeing colours. This can be switched off in the settings.

When the first result is saved, the tournament remembers the game's points table. Later changes to the game don't affect old tournaments.

### During the tournament

- **Add a game:** possible at any time, in the setup or on the dashboard via "Add game" next to the schedule.
- **Another round:** if a game was over too quickly, "Play another round" under "Play" adds a round (up to 9). The results of all rounds are added up and ranked again. An unplayed round can be dropped again.
- **Tie-breaker:** when all games are played and several share first place, the dashboard offers a tie-breaker. Only the tied teams or players play. It gives no points but decides their order.

## Pictures

Players, teams and tournaments can have a picture. Click the picture (or the initials) to choose one:

- **Avatars:** premade pictures that always work, even offline
- **Link:** the address of an image on the web. It is loaded from there each time, so it needs internet access.
- **Upload:** an image from the device. It is cropped to a square, scaled down to 192 px and stored in the database.

## Teams

The **Teams** page holds saved teams with name, colour, picture and usual players. In a tournament's setup, "Add a saved team" brings one in with its players. Each tournament team can also be saved to, or updated in, the team list.

## Settings and languages

The **Settings** page applies to the current device only (stored in a cookie): language, light/dark theme, accent colour, text size, fewer animations, team shapes and pictures in lists.

The app is available in English and German. To add a language, copy `src/lib/i18n/de.ts`, translate the texts and register the file in `LANGUAGES` in `src/lib/i18n/index.ts`. Any text a language doesn't define falls back to English. See [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md#translations).

## Documentation

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): structure, data model, syncing between devices
- [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md): development, commands, conventions, translations
