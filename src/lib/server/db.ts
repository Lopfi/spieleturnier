import { randomUUID } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { drawSides, emptyData, emptyGame, fitTeams, mixTeams } from '#lib/rules.ts';
import type { Game, GameInput, Player, Tournament, TournamentData } from '#lib/types.ts';

/** Was beide SQLite-Treiber gemeinsam können: node:sqlite unter Node, bun:sqlite unter Bun. */
type Param = string | number;
interface Conn {
	exec(sql: string): void;
	prepare(sql: string): { all(...a: Param[]): unknown[]; get(...a: Param[]): unknown; run(...a: Param[]): { changes: number | bigint } };
}
const isBun = 'Bun' in globalThis;
// Der Name steht in einer Variablen, damit Vite den jeweils anderen Treiber nicht auflösen will.
const driver: string = isBun ? 'bun:sqlite' : 'node:sqlite';
const sqlite = await import(/* @vite-ignore */ driver);
const open = (file: string): Conn => (isBun ? new sqlite.Database(file) : new sqlite.DatabaseSync(file));

let conn: Conn | undefined;
/** Öffnet die Datenbank erst beim ersten Zugriff, damit der Build keine Datei anlegt. */
function db() {
	if (conn) return conn;
	const file = resolve(process.env.DATABASE_PATH || 'data/turnier.db');
	mkdirSync(dirname(file), { recursive: true });
	conn = open(file);
	conn.exec(`
		PRAGMA journal_mode = WAL;
		PRAGMA busy_timeout = 3000;
		CREATE TABLE IF NOT EXISTS players (
			id TEXT PRIMARY KEY, name TEXT NOT NULL, archived INTEGER NOT NULL DEFAULT 0
		);
		CREATE TABLE IF NOT EXISTS games (
			id TEXT PRIMARY KEY, name TEXT NOT NULL, settings TEXT NOT NULL, archived INTEGER NOT NULL DEFAULT 0
		);
		CREATE TABLE IF NOT EXISTS tournaments (
			id TEXT PRIMARY KEY, name TEXT NOT NULL, rev INTEGER NOT NULL DEFAULT 1,
			created_at TEXT NOT NULL, data TEXT NOT NULL
		);
	`);
	return conn;
}
type Row = Record<string, string | number>;
const all = (sql: string, ...a: Param[]) => db().prepare(sql).all(...a) as Row[];
// bun:sqlite liefert null statt undefined, wenn keine Zeile passt
const one = (sql: string, ...a: Param[]) => (db().prepare(sql).get(...a) ?? undefined) as Row | undefined;
const run = (sql: string, ...a: Param[]) => Number(db().prepare(sql).run(...a).changes);
const byName = (a: { name: string }, b: { name: string }) => a.name.localeCompare(b.name, 'de');

/* ---------- Spieler ---------- */
const toPlayer = (r: Row): Player => ({ id: String(r.id), name: String(r.name), archived: !!r.archived });
/** Gelöschte Einträge bleiben archiviert, damit alte Turniere ihre Namen behalten. */
export const listPlayers = () => all('SELECT * FROM players').map(toPlayer).sort(byName);
const samePlayer = (name: string) => listPlayers().find((p) => p.name.toLowerCase() === name.toLowerCase());

export function addPlayers(names: string[]): Player[] {
	return names.map((name) => {
		const old = samePlayer(name);
		if (old) {
			if (old.archived) run('UPDATE players SET archived = 0 WHERE id = ?', old.id);
			return { ...old, archived: false };
		}
		const p = { id: randomUUID(), name, archived: false };
		run('INSERT INTO players (id, name) VALUES (?, ?)', p.id, p.name);
		return p;
	});
}
export function renamePlayer(id: string, name: string): 'ok' | 'taken' | 'missing' {
	const other = samePlayer(name);
	if (other && other.id !== id) return 'taken';
	return run('UPDATE players SET name = ? WHERE id = ?', name, id) ? 'ok' : 'missing';
}
export const archivePlayer = (id: string) => run('UPDATE players SET archived = 1 WHERE id = ?', id);

/* ---------- Spiele ---------- */
const toGame = (r: Row): Game => ({ ...emptyGame(), ...JSON.parse(String(r.settings)), id: String(r.id), name: String(r.name), archived: !!r.archived });
export const listGames = () => all('SELECT * FROM games').map(toGame).sort(byName);
export function addGame({ name, ...settings }: GameInput): Game {
	const id = randomUUID();
	run('INSERT INTO games (id, name, settings) VALUES (?, ?, ?)', id, name, JSON.stringify(settings));
	return { ...settings, name, id, archived: false };
}
export const updateGame = (id: string, { name, ...settings }: GameInput) =>
	run('UPDATE games SET name = ?, settings = ? WHERE id = ?', name, JSON.stringify(settings), id);
export const archiveGame = (id: string) => run('UPDATE games SET archived = 1 WHERE id = ?', id);

/* ---------- Turniere ---------- */
const toTournament = (r: Row): Tournament => ({
	id: String(r.id), name: String(r.name), rev: Number(r.rev), createdAt: String(r.created_at),
	data: { ...emptyData(), ...JSON.parse(String(r.data)) }
});
export const listTournaments = () => all('SELECT * FROM tournaments ORDER BY created_at DESC').map(toTournament);
export const getTournament = (id: string) => {
	const r = one('SELECT * FROM tournaments WHERE id = ?', id);
	return r && toTournament(r);
};
export const getRev = (id: string) => one('SELECT rev FROM tournaments WHERE id = ?', id)?.rev;
export function addTournament(name: string, data: TournamentData = emptyData()): string {
	const id = randomUUID();
	run('INSERT INTO tournaments (id, name, created_at, data) VALUES (?, ?, ?, ?)', id, name, new Date().toISOString(), JSON.stringify(data));
	return id;
}
/** Speichert nur, wenn seit rev niemand anderes gespeichert hat. */
export const saveTournament = (id: string, rev: number, name: string, data: TournamentData) =>
	run('UPDATE tournaments SET name = ?, data = ?, rev = rev + 1 WHERE id = ? AND rev = ?', name, JSON.stringify(data), id, rev) > 0;
export const deleteTournament = (id: string) => run('DELETE FROM tournaments WHERE id = ?', id);

export function addDemo(): string {
	const players = addPlayers(['Anna', 'Ben', 'Clara', 'David', 'Emma', 'Finn', 'Greta', 'Hannes']);
	const have = listGames();
	const g = (name: string, o: Partial<GameInput>) => have.find((x) => x.name === name && !x.archived) ?? addGame({ ...emptyGame(), name, ...o });
	const kubb = g('Kubb', {});
	const darts = g('Darts', { mode: 'solo', entry: 'high', rounds: 2, combine: 'avg' });
	const kicker = g('Tischkicker', { maxPlayers: 4 });
	const kart = g('Mario Kart', { maxPlayers: 4, entry: 'high', score: { type: 'places', max: 10, min: 1, pts: [8, 5, 3, 1] } });
	const d = emptyData();
	d.roster = players.map((p) => ({ p: p.id, team: null }));
	fitTeams(d);
	mixTeams(d);
	const m = { swap: true, combine: 'sum' as const, drawn: false, pick: {}, results: [], snap: null, b: null };
	d.matches = [
		{ ...m, id: randomUUID(), mode: 'team', a: kubb.id, rounds: 1 },
		{ ...m, id: randomUUID(), mode: 'split', a: kicker.id, b: kart.id, rounds: 2 },
		{ ...m, id: randomUUID(), mode: 'solo', a: darts.id, rounds: 2 }
	];
	d.matches[1].pick = drawSides({ d, players, games: listGames() }, d.matches[1]);
	return addTournament('Beispielturnier', d);
}
