# Spieleturnier

SvelteKit-App für Spieleabende: Spieler, Spiele und Turniere werden dauerhaft in einer SQLite-Datei gespeichert.

## Starten

Du brauchst [Node.js](https://nodejs.org) ab Version 22.17.

```bash
npm install
npm run build
npm start
```

Die App läuft dann auf http://localhost:3000. Andere Geräte im selben WLAN öffnen `http://<IP-Adresse des Rechners>:3000`.
Zum Entwickeln: `npm run dev`. Prüfen: `npm run check` und `npm test`.

### Mit Bun

Statt Node geht auch [Bun](https://bun.sh) ab Version 1.2. Die App nimmt dann automatisch Buns eingebautes SQLite.

```bash
bun install
bun run build:bun
bun run start:bun
```

Zum Entwickeln: `bun run dev:bun`. Tests laufen weiter mit `bun run test`.

## Daten

Alles liegt in `data/turnier.db`. Für eine Sicherung beendest du die App und kopierst den Ordner `data`.

| Variable | Bedeutung | Standard |
| --- | --- | --- |
| `DATABASE_PATH` | Ort der Datenbank | `data/turnier.db` |
| `PORT` | Port des Servers | `3000` |

## Docker

```bash
docker build -t spieleturnier .
docker run -p 3000:3000 -v spieleturnier:/data spieleturnier
```

## Zugriff

Die App hat keine Anmeldung. Wer die Adresse erreicht, kann alles ändern und löschen. Stell sie deshalb nur mit vorgeschaltetem Passwortschutz oder VPN ins Internet.

## So wird gewertet

1. Jede Runde bekommt ein Ergebnis: eine Reihenfolge oder eine Zahl pro Teilnehmer.
2. Bei zwei Runden werden die Ergebnisse addiert. Bei „Reihenfolge“ sind das die Plätze, die kleinste Summe führt.
3. Aus den Summen entsteht eine neue Rangliste. Erst dafür gibt es die Punkte aus der Punkteverteilung des Spiels.
4. Bei zwei parallelen Spielen hat jedes Spiel seine eigene Rangliste. Die Punkte aus beiden werden addiert oder gemittelt.

Bei zwei Runden kann ein Spiel stattdessen „Punkte in jeder Runde“ vergeben: Jeder Platz in einer Runde bringt die Punkte aus der Punkteverteilung, die Punkte beider Runden werden addiert.

Bei zwei parallelen Spielen lost die App die Spieler so aus, dass beide Spiele möglichst gleich viele Spieler haben und jedes Team in beiden Spielen möglichst gleich stark vertreten ist. Die Höchstzahl an Spielern geht vor.

Bei gleicher Summe teilen sich die Teilnehmer den Platz und bekommen dieselben Punkte. Hat jemand eine Runde weniger gespielt als andere, zählt sie wie das schlechteste Ergebnis dieser Runde.

Jedes Team hat neben seiner Farbe eine feste Form (Kreis, Quadrat, Dreieck …), damit man Teams auch ohne Farbsehen unterscheiden kann.

### Während des Turniers

- **Spiel hinzufügen:** geht jederzeit, im Setup oder im Dashboard über „Spiel hinzufügen“ beim Spielplan.
- **Noch eine Runde:** Ist ein Spiel zu schnell vorbei, hängt „Noch eine Runde spielen“ unter „Spielen“ eine weitere Runde an (bis zu 9). Die Ergebnisse aller Runden werden zusammengezählt und neu gewertet. Eine noch nicht gespielte Runde lässt sich wieder streichen.
- **Stechen:** Sind alle Spiele gespielt und teilen sich mehrere den ersten Platz, bietet das Dashboard ein Stechen an. Nur die Punktgleichen spielen mit. Das Stechen bringt keine Punkte, entscheidet aber die Reihenfolge unter ihnen.

Mit dem ersten Ergebnis merkt sich das Turnier die Punkteverteilung. Spätere Änderungen am Spiel verschieben alte Turniere nicht.

## Aufbau

- `src/lib/rules.ts`: Regeln und Punkte, getestet in `rules.test.ts`
- `src/lib/server/db.ts`: Datenbank (`node:sqlite` unter Node, `bun:sqlite` unter Bun)
- `src/lib/tournament.svelte.ts`: geöffnetes Turnier, Rückgängig, Abgleich zwischen Geräten
- `src/routes`: Seiten und API

## Dokumentation

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): Aufbau, Datenmodell, Abgleich zwischen Geräten
- [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md): Entwickeln, Befehle, Konventionen
