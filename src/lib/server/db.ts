import { randomUUID } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import type { Messages } from '#lib/i18n/index.ts';
import type { Picture } from '#lib/pictures.ts';
import { drawSides, emptyData, emptyGame, fitTeams, mixTeams } from '#lib/rules.ts';
import type { Game, GameInput, Player, SavedTeam, SavedTeamInput, Tournament, TournamentData } from '#lib/types.ts';

/** What both SQLite drivers have in common: node:sqlite under Node, bun:sqlite under Bun. */
type Param = string | number | null;
interface Conn {
	exec(sql: string): void;
	prepare(sql: string): { all(...a: Param[]): unknown[]; get(...a: Param[]): unknown; run(...a: Param[]): { changes: number | bigint } };
}
const isBun = 'Bun' in globalThis;
// The name is in a variable so Vite doesn't try to resolve the driver that isn't available.
const driver: string = isBun ? 'bun:sqlite' : 'node:sqlite';
const sqlite = await import(/* @vite-ignore */ driver);
const open = (file: string): Conn => (isBun ? new sqlite.Database(file) : new sqlite.DatabaseSync(file));

let conn: Conn | undefined;
/** Opens the database on first use, so the build doesn't create a file. */
function db() {
	if (conn) return conn;
	const file = resolve(process.env.DATABASE_PATH || 'data/turnier.db');
	mkdirSync(dirname(file), { recursive: true });
	const c = open(file);
	c.exec(`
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
		CREATE TABLE IF NOT EXISTS teams (
			id TEXT PRIMARY KEY, name TEXT NOT NULL, color INTEGER NOT NULL DEFAULT 0, picture TEXT,
			members TEXT NOT NULL DEFAULT '[]', archived INTEGER NOT NULL DEFAULT 0
		);
	`);
	// Databases from earlier versions: add columns that are missing
	const has = (table: string, col: string) => (c.prepare(`PRAGMA table_info(${table})`).all() as Row[]).some((r) => r.name === col);
	if (!has('players', 'picture')) c.exec('ALTER TABLE players ADD COLUMN picture TEXT');
	return (conn = c);
}
type Row = Record<string, string | number | null>;
const all = (sql: string, ...a: Param[]) => db().prepare(sql).all(...a) as Row[];
// bun:sqlite returns null instead of undefined when no row matches
const one = (sql: string, ...a: Param[]) => (db().prepare(sql).get(...a) ?? undefined) as Row | undefined;
const run = (sql: string, ...a: Param[]) => Number(db().prepare(sql).run(...a).changes);
const byName = (a: { name: string }, b: { name: string }) => a.name.localeCompare(b.name);
const pic = (v: unknown): Picture => (typeof v === 'string' && v ? v : null);

/* ---------- Players ---------- */
const toPlayer = (r: Row): Player => ({ id: String(r.id), name: String(r.name), picture: pic(r.picture), archived: !!r.archived });
/** Deleted entries stay archived, so old tournaments keep their names. */
export const listPlayers = () => all('SELECT * FROM players').map(toPlayer).sort(byName);
const samePlayer = (name: string) => listPlayers().find((p) => p.name.toLowerCase() === name.toLowerCase());

export function addPlayers(names: string[]): Player[] {
	return names.map((name) => {
		const old = samePlayer(name);
		if (old) {
			if (old.archived) run('UPDATE players SET archived = 0 WHERE id = ?', old.id);
			return { ...old, archived: false };
		}
		const p: Player = { id: randomUUID(), name, picture: null, archived: false };
		run('INSERT INTO players (id, name) VALUES (?, ?)', p.id, p.name);
		return p;
	});
}
export function updatePlayer(id: string, change: { name?: string; picture?: Picture }): 'ok' | 'taken' | 'missing' {
	if (!one('SELECT id FROM players WHERE id = ?', id)) return 'missing';
	if (change.name !== undefined) {
		const other = samePlayer(change.name);
		if (other && other.id !== id) return 'taken';
		run('UPDATE players SET name = ? WHERE id = ?', change.name, id);
	}
	if (change.picture !== undefined) run('UPDATE players SET picture = ? WHERE id = ?', change.picture, id);
	return 'ok';
}
export const archivePlayer = (id: string) => run('UPDATE players SET archived = 1 WHERE id = ?', id);

/* ---------- Team library ---------- */
const toTeam = (r: Row): SavedTeam => ({
	id: String(r.id), name: String(r.name), color: Number(r.color), picture: pic(r.picture),
	members: JSON.parse(String(r.members ?? '[]')), archived: !!r.archived
});
export const listTeams = () => all('SELECT * FROM teams').map(toTeam).sort(byName);
export function addTeam(t: SavedTeamInput): SavedTeam {
	const id = randomUUID();
	run('INSERT INTO teams (id, name, color, picture, members) VALUES (?, ?, ?, ?, ?)', id, t.name, t.color, t.picture, JSON.stringify(t.members));
	return { ...t, id, archived: false };
}
export const updateTeam = (id: string, t: SavedTeamInput) =>
	run('UPDATE teams SET name = ?, color = ?, picture = ?, members = ?, archived = 0 WHERE id = ?', t.name, t.color, t.picture, JSON.stringify(t.members), id);
export const archiveTeam = (id: string) => run('UPDATE teams SET archived = 1 WHERE id = ?', id);

/* ---------- Games ---------- */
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

/* ---------- Tournaments ---------- */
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
/** Saves only if nobody else has saved since rev. */
export const saveTournament = (id: string, rev: number, name: string, data: TournamentData) =>
	run('UPDATE tournaments SET name = ?, data = ?, rev = rev + 1 WHERE id = ? AND rev = ?', name, JSON.stringify(data), id, rev) > 0;
export const deleteTournament = (id: string) => run('DELETE FROM tournaments WHERE id = ?', id);

/** Creates a sample tournament with players and games in the language of m. */
export function addDemo(m: Messages): string {
	const players = addPlayers(m.demo.players);
	const have = listGames();
	const g = (name: string, o: Partial<GameInput>) => have.find((x) => x.name === name && !x.archived) ?? addGame({ ...emptyGame(), name, ...o });
	const kubb = g('Kubb', {});
	const darts = g('Darts', { mode: 'solo', entry: 'high', rounds: 2, combine: 'avg' });
	const kicker = g(m.demo.foosball, { maxPlayers: 4 });
	const kart = g(m.demo.racing, { maxPlayers: 4, entry: 'high', score: { type: 'places', max: 10, min: 1, pts: [8, 5, 3, 1] } });
	const d = emptyData();
	d.picture = 'p:trophy';
	d.roster = players.map((p) => ({ p: p.id, team: null }));
	fitTeams(d);
	mixTeams(d);
	const base = { swap: true, combine: 'sum' as const, drawn: false, pick: {}, results: [], snap: null, b: null };
	d.matches = [
		{ ...base, id: randomUUID(), mode: 'team', a: kubb.id, rounds: 1 },
		{ ...base, id: randomUUID(), mode: 'split', a: kicker.id, b: kart.id, rounds: 2 },
		{ ...base, id: randomUUID(), mode: 'solo', a: darts.id, rounds: 2 }
	];
	d.matches[1].pick = drawSides({ d, players, games: listGames() }, d.matches[1]);
	return addTournament(m.demo.name, d);
}
