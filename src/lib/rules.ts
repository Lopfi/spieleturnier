import type { Picture } from './pictures.ts';
import { L, locale } from './settings.svelte.ts';
import type { Game, GameInput, Match, Part, Player, Result, SavedTeam, Score, TournamentData } from './types.ts';

/** Team colours. Their names are in the language files (colors), in the same order. */
export const COLORS = [
	'#d92b34', '#2458e6', '#17834a', '#8436e0', '#c95500', '#cf2a7f',
	'#007d80', '#84512f', '#86183c', '#1577b8', '#6d7700', '#586070'
];
const wrap = (i: number) => ((i % 12) + 12) % 12;
export const color = (i: number) => COLORS[wrap(i)];
export const colorName = (i: number) => L().colors[wrap(i)];

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
export const fmt = (n: number) => (Math.round(n * 100) / 100).toLocaleString(locale());
export function shuffle<T>(list: T[]): T[] {
	const a = [...list];
	for (let i = a.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		[a[i], a[j]] = [a[j], a[i]];
	}
	return a;
}

export const emptyGame = (): GameInput => ({
	name: '', maxPlayers: null, mode: 'team', entry: 'rank', rounds: 1, perRound: false, combine: 'sum',
	score: { type: 'range', max: 10, min: 1, pts: [10, 7, 5, 3, 2, 1] }
});
export const emptyData = (): TournamentData => ({ size: 2, order: 'fixed', teams: [], roster: [], matches: [] });

/** Everything the rules need: the tournament plus lookups in the libraries. */
export interface Ctx {
	d: TournamentData;
	players: Player[];
	games: Game[];
}

const byId = <T extends { id: string }>(list: T[], id: string | null) => list.find((x) => x.id === id);
export const playerName = (c: Ctx, id: string) => byId(c.players, id)?.name ?? L().common.unknown;
export const playerPicture = (c: Ctx, id: string): Picture => byId(c.players, id)?.picture ?? null;
export const team = (c: Ctx, id: string | null) => byId(c.d.teams, id);
export const members = (c: Ctx, teamId: string) => c.d.roster.filter((r) => r.team === teamId).map((r) => r.p);
export const teamOf = (c: Ctx, p: string) => team(c, c.d.roster.find((r) => r.p === p)?.team ?? null);
/** Colour index of a player: their team's, otherwise their position. Picks colour and shape. */
export const playerMark = (c: Ctx, p: string) => {
	const t = teamOf(c, p);
	return t ? t.color : c.d.roster.findIndex((r) => r.p === p);
};
export const playerColor = (c: Ctx, p: string) => color(playerMark(c, p));
export const unassigned = (c: Ctx) => c.d.roster.filter((r) => !team(c, r.team)).map((r) => r.p);

/* ---------- Games in the tournament ---------- */
export const parts = (m: Match): Part[] => (m.mode === 'split' ? ['a', 'b'] : ['a']);
export function gameOf(c: Ctx, m: Match, part: Part): Game {
	return (
		m.snap?.[part] ??
		byId(c.games, m[part]) ?? { ...emptyGame(), id: '', archived: true, name: L().games.noneChosen }
	);
}
export const title = (c: Ctx, m: Match) => (m.tiebreak ? L().tiebreak.prefix : '') + parts(m).map((p) => gameOf(c, m, p).name).join(L().common.and);
export const isDone = (m: Match) => m.results.length >= m.rounds;
export const roundsText = (n: number) => L().rounds.count(n);
/** Most rounds a game can have, including rounds added later */
export const MAX_ROUNDS = 9;

/** Which of the two parallel games a player is in, in this round. */
export function side(c: Ctx, m: Match, p: string, round: number): Part {
	const t = teamOf(c, p);
	const group = t ? members(c, t.id) : c.d.roster.map((r) => r.p);
	const first: Part = m.pick[p] ?? (group.indexOf(p) % 2 ? 'b' : 'a');
	return round % 2 === 1 && m.swap ? (first === 'a' ? 'b' : 'a') : first;
}

export interface Entrant { k: string; t: string | null; p: string[]; label: string; sub: string; color: string; mark: number; picture: Picture }
export function entrants(c: Ctx, m: Match, part: Part, round: number): Entrant[] {
	// In a tie-breaker only the tied players, or the players of tied teams, take part
	const tied = (p: string) => !m.tiebreak || m.tiebreak.includes(p) || m.tiebreak.includes(teamOf(c, p)?.id ?? '');
	const plays = (p: string) => tied(p) && (m.mode !== 'split' || side(c, m, p, round) === part);
	if (m.mode === 'solo' || !c.d.teams.length)
		return c.d.roster.filter((r) => plays(r.p)).map(({ p }) => {
			const t = teamOf(c, p);
			return { k: p, t: t?.id ?? null, p: [p], label: playerName(c, p), sub: t?.name ?? '', color: playerColor(c, p), mark: playerMark(c, p), picture: playerPicture(c, p) };
		});
	return c.d.teams
		.map((t) => ({ t, p: members(c, t.id).filter(plays) }))
		.filter((e) => e.p.length)
		.map(({ t, p }) => {
			const names = p.map((i) => playerName(c, i)).join(', ');
			const split = m.mode === 'split';
			return { k: t.id, t: t.id, p, label: split ? names : t.name, sub: split ? t.name : names, color: color(t.color), mark: t.color, picture: split && p.length === 1 ? playerPicture(c, p[0]) : (t.picture ?? null) };
		});
}

/**
 * Randomly splits the players between the two games: both games get as close to the same number of players as possible,
 * and every team is split as evenly as possible between them. The games' player limits come first.
 */
export function drawSides(c: Ctx, m: Match): Record<string, Part> {
	const groups = (c.d.teams.length ? [...c.d.teams.map((t) => members(c, t.id)), unassigned(c)] : [c.d.roster.map((r) => r.p)])
		.filter((g) => g.length);
	const total = groups.reduce((s, g) => s + g.length, 0);
	const cap = { a: gameOf(c, m, 'a').maxPlayers ?? Infinity, b: gameOf(c, m, 'b').maxPlayers ?? Infinity };
	// Target for game a: half, rounded up or down at random for an odd number, within the player limits
	const half = total % 2 && Math.random() < 0.5 ? Math.ceil(total / 2) : Math.floor(total / 2);
	const goal = Math.max(0, Math.min(total, cap.a, Math.max(half, total - cap.b)));
	// Halve every team first, then hand out the extra players of odd-sized teams at random
	const inA = groups.map((g) => Math.floor(g.length / 2));
	let a = inA.reduce((s, n) => s + n, 0);
	for (const i of shuffle(groups.map((g, i) => i).filter((i) => groups[i].length % 2)))
		if (a < goal) { inA[i]++; a++; }
	// If that misses the target (because of a player limit), move players from the team most present on the full side
	while (a !== goal) {
		const up = a < goal;
		const room = (i: number) => (up ? groups[i].length - inA[i] : inA[i]);
		const i = shuffle(groups.map((g, i) => i)).filter((i) => room(i) > 0).sort((x, y) => room(y) - room(x))[0];
		if (i === undefined) break;
		inA[i] += up ? 1 : -1;
		a += up ? 1 : -1;
	}
	const pick: Record<string, Part> = {};
	groups.forEach((g, i) => shuffle(g).forEach((p, j) => (pick[p] = j < inA[i] ? 'a' : 'b')));
	return pick;
}

/* ---------- Scoring ---------- */
export function pointsFor(s: Score, rank: number, n: number): number {
	if (s.type === 'places') return s.pts[rank - 1] ?? 0;
	return n < 2 ? s.max : Math.round(s.max - ((s.max - s.min) * (rank - 1)) / (n - 1));
}

/** rounds: entered results, got: points per round (only when points are awarded per round) */
export interface BoardRow { k: string; t: string | null; p: string[]; rounds: (number | null)[]; got: (number | null)[]; sum: number; rank: number; points: number }

/** Place of a result within one round. Equal results share the place. */
const placeIn = (res: Result[], v: number, high: boolean) => 1 + res.filter((o) => (high ? o.v > v : o.v < v)).length;

/**
 * Adds up the results of all rounds of a game and ranks the totals. Only this overall place earns points.
 * For "finishing order" the places are added up and the lowest total leads.
 * If someone played fewer rounds than others, a missing round counts as that round's worst result.
 * With perRound, every round instead earns points for the place in that round, and the sum of points decides.
 */
export function board(game: Pick<Game, 'entry' | 'score' | 'perRound'>, rounds: Result[][]): BoardRow[] {
	const rows = new Map<string, BoardRow>();
	rounds.forEach((res, i) => {
		for (const r of res) {
			const row = rows.get(r.k) ?? { k: r.k, t: r.t, p: [], rounds: rounds.map(() => null), got: rounds.map(() => null), sum: 0, rank: 0, points: 0 };
			row.rounds[i] = r.v;
			row.p = [...new Set([...row.p, ...r.p])];
			rows.set(r.k, row);
		}
	});
	const list = [...rows.values()];
	const high = game.entry === 'high';
	const perRound = !!game.perRound && rounds.length > 1;
	const worst = rounds.map((res) => (res.length ? (high ? Math.min : Math.max)(...res.map((r) => r.v)) : null));
	if (perRound)
		for (const row of list)
			row.got = row.rounds.map((v, i) => (v === null ? null : pointsFor(game.score, placeIn(rounds[i], v, high), rounds[i].length)));
	// What a round contributes: the result itself or the points for it
	const value = (row: BoardRow, i: number) => (perRound ? row.got[i] : row.rounds[i]);
	const worstValue = (i: number) =>
		worst[i] === null ? null : perRound ? pointsFor(game.score, placeIn(rounds[i], worst[i]!, high), rounds[i].length) : worst[i];
	const played = (r: BoardRow) => r.rounds.filter((v) => v !== null).length;
	const most = Math.max(0, ...list.map(played));
	for (const row of list) {
		let missing = most - played(row);
		let sum = 0;
		row.rounds.forEach((v, i) => {
			const w = worstValue(i);
			if (v !== null) sum += value(row, i)!;
			else if (missing > 0 && w !== null) { sum += w; missing--; }
		});
		row.sum = Math.round(sum * 1000) / 1000;
	}
	const better = (o: BoardRow, row: BoardRow) => (high || perRound ? o.sum > row.sum : o.sum < row.sum);
	for (const row of list) {
		row.rank = 1 + list.filter((o) => better(o, row)).length;
		row.points = perRound ? row.sum : pointsFor(game.score, row.rank, list.length);
	}
	return list.sort((a, b) => a.rank - b.rank);
}
export const matchBoard = (c: Ctx, m: Match, part: Part) => board(gameOf(c, m, part), m.results.map((r) => r[part]));

const combine = (how: 'sum' | 'avg', v: number[]) => {
	const s = v.reduce((a, b) => a + b, 0);
	return how === 'avg' ? s / v.length : s;
};
export interface MatchPoints { teams: Record<string, number>; players: Record<string, number> }
export function matchPoints(c: Ctx, m: Match): MatchPoints {
	const teams: Record<string, number[]> = {};
	const players: Record<string, number[]> = {};
	if (isDone(m) && !m.tiebreak)
		for (const part of parts(m)) {
			const inPart: Record<string, number[]> = {};
			for (const row of matchBoard(c, m, part)) {
				if (row.t) (inPart[row.t] ??= []).push(row.points);
				for (const p of row.p) (players[p] ??= []).push(row.points);
			}
			for (const t in inPart) (teams[t] ??= []).push(combine(gameOf(c, m, part).combine, inPart[t]));
		}
	const total = (o: Record<string, number[]>) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, combine(m.combine, v)]));
	return { teams: total(teams), players: total(players) };
}

export interface Standing { id: string; name: string; color: string; mark: number; picture: Picture; points: number; rank: number }
export function standings(c: Ctx, who: 'teams' | 'players'): Standing[] {
	const all = c.d.matches.map((m) => matchPoints(c, m)[who]);
	const list = who === 'teams'
		? c.d.teams.map((t) => ({ id: t.id, name: t.name, color: color(t.color), mark: t.color, picture: t.picture ?? null }))
		: c.d.roster.map(({ p }) => ({ id: p, name: playerName(c, p), color: playerColor(c, p), mark: playerMark(c, p), picture: playerPicture(c, p) }));
	const rows = list.map((u) => ({ ...u, points: Math.round(all.reduce((s, x) => s + (x[u.id] ?? 0), 0) * 100) / 100, rank: 0 }));
	const ahead = (o: Standing, r: Standing) => o.points > r.points || (o.points === r.points && breaks(c, who, o.id, r.id) < 0);
	for (const r of rows) r.rank = 1 + rows.filter((o) => ahead(o, r)).length;
	return rows.sort((a, b) => a.rank - b.rank || b.points - a.points);
}

/** Place of a team or player in a finished tie-breaker, or null if they weren't in it */
function tiebreakRank(c: Ctx, m: Match, who: 'teams' | 'players', id: string): number | null {
	const rows = matchBoard(c, m, 'a').filter((r) => (who === 'teams' ? r.t === id : r.p.includes(id)));
	return rows.length ? Math.min(...rows.map((r) => r.rank)) : null;
}
/** Compares two entrants with equal points by the finished tie-breakers; the first one where they differ decides. */
function breaks(c: Ctx, who: 'teams' | 'players', x: string, y: string): number {
	for (const m of c.d.matches) {
		if (!m.tiebreak || !isDone(m)) continue;
		const a = tiebreakRank(c, m, who, x);
		const b = tiebreakRank(c, m, who, y);
		if (a !== null && b !== null && a !== b) return a - b;
	}
	return 0;
}

/** Who is tied for first once all games are played and no tie-breaker has decided it: candidates for a tie-breaker. */
export function tiedAtTop(c: Ctx): Standing[] {
	const d = c.d;
	if (!d.matches.length || !d.matches.every(isDone)) return [];
	const first = standings(c, d.teams.length ? 'teams' : 'players').filter((s) => s.rank === 1);
	return first.length > 1 ? first : [];
}

export const currentMatch = (d: TournamentData) =>
	d.matches.find((m) => !isDone(m) && (d.order === 'fixed' || m.drawn || m.results.length)) ?? null;
export const inWheel = (d: TournamentData) => d.matches.filter((m) => !isDone(m) && !m.drawn && !m.results.length);

/* ---------- Teams ---------- */
export function addTeam(d: TournamentData) {
	let c = 0;
	while (c < 12 && d.teams.some((t) => t.color === c)) c++;
	const reuse = c === 12;
	if (reuse) c = d.teams.length % 12;
	d.teams.push({ id: uid(), name: L().teams.defaultName(colorName(c), reuse ? Math.floor(d.teams.length / 12) + 1 : 0), color: c, size: d.size, picture: null, saved: null });
}
/** Adds a team from the library with its usual players. Players already in another team move over. */
export function addSavedTeam(d: TournamentData, s: SavedTeam) {
	const id = uid();
	d.teams.push({ id, name: s.name, color: s.color, size: Math.max(d.size, s.members.length), picture: s.picture, saved: s.id });
	for (const p of s.members) {
		const r = d.roster.find((x) => x.p === p);
		if (r) r.team = id;
		else d.roster.push({ p, team: id });
	}
	trim(d);
}
/** Removes players from teams that no longer exist or have become too small. */
export function trim(d: TournamentData) {
	const count: Record<string, number> = {};
	for (const r of d.roster) {
		const t = d.teams.find((x) => x.id === r.team);
		if (!t || (count[t.id] = (count[t.id] ?? 0) + 1) > t.size) r.team = null;
	}
}
export function fitTeams(d: TournamentData) {
	const n = Math.ceil(d.roster.length / d.size);
	d.teams = d.teams.slice(0, n);
	while (d.teams.length < n) addTeam(d);
	for (const t of d.teams) t.size = d.size;
	trim(d);
}
export function nextTeam(d: TournamentData) {
	const n = (id: string) => d.roster.filter((r) => r.team === id).length;
	return d.teams.filter((t) => n(t.id) < t.size).sort((a, b) => n(a.id) - n(b.id))[0];
}
export function mixTeams(d: TournamentData) {
	for (const r of d.roster) r.team = null;
	for (const r of shuffle(d.roster)) r.team = nextTeam(d)?.id ?? null;
}
