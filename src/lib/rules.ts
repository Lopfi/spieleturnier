import type { Game, GameInput, Match, Part, Player, Result, Score, TournamentData } from './types.ts';

export const COLORS: [string, string][] = [
	['Rot', '#d92b34'], ['Blau', '#2458e6'], ['Grün', '#17834a'], ['Lila', '#8436e0'],
	['Orange', '#c95500'], ['Pink', '#cf2a7f'], ['Petrol', '#007d80'], ['Braun', '#84512f'],
	['Weinrot', '#86183c'], ['Himmel', '#1577b8'], ['Oliv', '#6d7700'], ['Grau', '#586070']
];
export const color = (i: number) => COLORS[((i % 12) + 12) % 12][1];
export const MODES = { team: 'Teams gegeneinander', solo: 'Alle einzeln', split: 'Zwei Spiele parallel' };
export const KINDS = { rank: 'Reihenfolge', high: 'Höchste Zahl gewinnt', low: 'Niedrigste Zahl gewinnt' };

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
export const fmt = (n: number) => (Math.round(n * 100) / 100).toLocaleString('de-DE');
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

/** Alles, was die Regeln brauchen: das Turnier plus Nachschlagen in den Bibliotheken. */
export interface Ctx {
	d: TournamentData;
	players: Player[];
	games: Game[];
}

const byId = <T extends { id: string }>(list: T[], id: string | null) => list.find((x) => x.id === id);
export const playerName = (c: Ctx, id: string) => byId(c.players, id)?.name ?? 'Unbekannt';
export const team = (c: Ctx, id: string | null) => byId(c.d.teams, id);
export const members = (c: Ctx, teamId: string) => c.d.roster.filter((r) => r.team === teamId).map((r) => r.p);
export const teamOf = (c: Ctx, p: string) => team(c, c.d.roster.find((r) => r.p === p)?.team ?? null);
/** Farbindex eines Spielers: der seines Teams, sonst seine Position. Bestimmt Farbe und Form. */
export const playerMark = (c: Ctx, p: string) => {
	const t = teamOf(c, p);
	return t ? t.color : c.d.roster.findIndex((r) => r.p === p);
};
export const playerColor = (c: Ctx, p: string) => color(playerMark(c, p));
export const unassigned = (c: Ctx) => c.d.roster.filter((r) => !team(c, r.team)).map((r) => r.p);

/* ---------- Spiele im Turnier ---------- */
export const parts = (m: Match): Part[] => (m.mode === 'split' ? ['a', 'b'] : ['a']);
export function gameOf(c: Ctx, m: Match, part: Part): Game {
	return (
		m.snap?.[part] ??
		byId(c.games, m[part]) ?? { ...emptyGame(), id: '', archived: true, name: 'Kein Spiel gewählt' }
	);
}
export const title = (c: Ctx, m: Match) => (m.tiebreak ? 'Stechen: ' : '') + parts(m).map((p) => gameOf(c, m, p).name).join(' und ');
export const isDone = (m: Match) => m.results.length >= m.rounds;
export const roundsText = (n: number) => (n === 1 ? 'eine Runde' : n === 2 ? 'zwei Runden' : `${n} Runden`);
/** Wie viele Runden ein Spiel höchstens haben kann, auch durch nachträglich angehängte */
export const MAX_ROUNDS = 9;

/** In welchem der beiden parallelen Spiele ein Spieler in dieser Runde sitzt. */
export function side(c: Ctx, m: Match, p: string, round: number): Part {
	const t = teamOf(c, p);
	const group = t ? members(c, t.id) : c.d.roster.map((r) => r.p);
	const first: Part = m.pick[p] ?? (group.indexOf(p) % 2 ? 'b' : 'a');
	return round % 2 === 1 && m.swap ? (first === 'a' ? 'b' : 'a') : first;
}

export interface Entrant { k: string; t: string | null; p: string[]; label: string; sub: string; color: string; mark: number }
export function entrants(c: Ctx, m: Match, part: Part, round: number): Entrant[] {
	// Beim Stechen spielen nur die Spieler mit, die selbst oder deren Team im Gleichstand sind
	const tied = (p: string) => !m.tiebreak || m.tiebreak.includes(p) || m.tiebreak.includes(teamOf(c, p)?.id ?? '');
	const plays = (p: string) => tied(p) && (m.mode !== 'split' || side(c, m, p, round) === part);
	if (m.mode === 'solo' || !c.d.teams.length)
		return c.d.roster.filter((r) => plays(r.p)).map(({ p }) => {
			const t = teamOf(c, p);
			return { k: p, t: t?.id ?? null, p: [p], label: playerName(c, p), sub: t?.name ?? '', color: playerColor(c, p), mark: playerMark(c, p) };
		});
	return c.d.teams
		.map((t) => ({ t, p: members(c, t.id).filter(plays) }))
		.filter((e) => e.p.length)
		.map(({ t, p }) => {
			const names = p.map((i) => playerName(c, i)).join(', ');
			const split = m.mode === 'split';
			return { k: t.id, t: t.id, p, label: split ? names : t.name, sub: split ? t.name : names, color: color(t.color), mark: t.color };
		});
}

/**
 * Teilt die Spieler zufällig auf beide Spiele auf: Beide Spiele bekommen möglichst gleich viele Spieler,
 * und jedes Team ist in beiden Spielen möglichst gleich stark vertreten. Die Höchstzahl der Spiele geht vor.
 */
export function drawSides(c: Ctx, m: Match): Record<string, Part> {
	const groups = (c.d.teams.length ? [...c.d.teams.map((t) => members(c, t.id)), unassigned(c)] : [c.d.roster.map((r) => r.p)])
		.filter((g) => g.length);
	const total = groups.reduce((s, g) => s + g.length, 0);
	const cap = { a: gameOf(c, m, 'a').maxPlayers ?? Infinity, b: gameOf(c, m, 'b').maxPlayers ?? Infinity };
	// Ziel für Spiel a: die Hälfte, bei ungerader Zahl zufällig auf- oder abgerundet, innerhalb der Höchstzahlen
	const half = total % 2 && Math.random() < 0.5 ? Math.ceil(total / 2) : Math.floor(total / 2);
	const goal = Math.max(0, Math.min(total, cap.a, Math.max(half, total - cap.b)));
	// Erst jedes Team halbieren, die übrigen Spieler ungerader Teams zufällig verteilen
	const inA = groups.map((g) => Math.floor(g.length / 2));
	let a = inA.reduce((s, n) => s + n, 0);
	for (const i of shuffle(groups.map((g, i) => i).filter((i) => groups[i].length % 2)))
		if (a < goal) { inA[i]++; a++; }
	// Reicht das nicht (wegen der Höchstzahl), wandern Spieler aus dem Team, das dort am stärksten vertreten ist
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

/* ---------- Wertung ---------- */
export function pointsFor(s: Score, rank: number, n: number): number {
	if (s.type === 'places') return s.pts[rank - 1] ?? 0;
	return n < 2 ? s.max : Math.round(s.max - ((s.max - s.min) * (rank - 1)) / (n - 1));
}

/** rounds: eingetragene Ergebnisse, got: Punkte je Runde (nur wenn pro Runde gewertet wird) */
export interface BoardRow { k: string; t: string | null; p: string[]; rounds: (number | null)[]; got: (number | null)[]; sum: number; rank: number; points: number }

/** Platz jedes Ergebnisses innerhalb einer Runde, Gleichstand teilt sich den Platz. */
const placeIn = (res: Result[], v: number, high: boolean) => 1 + res.filter((o) => (high ? o.v > v : o.v < v)).length;

/**
 * Zählt die Ergebnisse aller Runden eines Spiels zusammen und bildet daraus eine neue Rangliste.
 * Erst dieser Gesamtplatz bringt Punkte. Bei „Reihenfolge“ werden die Plätze addiert, die kleinste Summe führt.
 * Hat jemand weniger Runden gespielt als andere, zählt die fehlende Runde wie deren schlechtestes Ergebnis.
 * Mit perRound bringt dagegen jede Runde Punkte für den Platz in dieser Runde, die Summe der Punkte entscheidet.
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
	// Was eine Runde einbringt: das Ergebnis selbst oder die Punkte dafür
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

export interface Standing { id: string; name: string; color: string; mark: number; points: number; rank: number }
export function standings(c: Ctx, who: 'teams' | 'players'): Standing[] {
	const all = c.d.matches.map((m) => matchPoints(c, m)[who]);
	const list = who === 'teams'
		? c.d.teams.map((t) => ({ id: t.id, name: t.name, color: color(t.color), mark: t.color }))
		: c.d.roster.map(({ p }) => ({ id: p, name: playerName(c, p), color: playerColor(c, p), mark: playerMark(c, p) }));
	const rows = list.map((u) => ({ ...u, points: Math.round(all.reduce((s, x) => s + (x[u.id] ?? 0), 0) * 100) / 100, rank: 0 }));
	const ahead = (o: Standing, r: Standing) => o.points > r.points || (o.points === r.points && breaks(c, who, o.id, r.id) < 0);
	for (const r of rows) r.rank = 1 + rows.filter((o) => ahead(o, r)).length;
	return rows.sort((a, b) => a.rank - b.rank || b.points - a.points);
}

/** Platz von Team oder Spieler in einem gespielten Stechen, oder null, wenn nicht dabei */
function tiebreakRank(c: Ctx, m: Match, who: 'teams' | 'players', id: string): number | null {
	const rows = matchBoard(c, m, 'a').filter((r) => (who === 'teams' ? r.t === id : r.p.includes(id)));
	return rows.length ? Math.min(...rows.map((r) => r.rank)) : null;
}
/** Vergleicht zwei Punktgleiche über die gespielten Stechen, das erste mit unterschiedlichem Platz entscheidet. */
function breaks(c: Ctx, who: 'teams' | 'players', x: string, y: string): number {
	for (const m of c.d.matches) {
		if (!m.tiebreak || !isDone(m)) continue;
		const a = tiebreakRank(c, m, who, x);
		const b = tiebreakRank(c, m, who, y);
		if (a !== null && b !== null && a !== b) return a - b;
	}
	return 0;
}

/** Wer nach allen Spielen punktgleich vorne liegt und noch kein Stechen hat: dafür kann man ein Stechen ansetzen. */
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
	d.teams.push({ id: uid(), name: `Team ${COLORS[c][0]}${reuse ? ` ${Math.floor(d.teams.length / 12) + 1}` : ''}`, color: c, size: d.size });
}
/** Nimmt Spieler heraus, deren Team fehlt oder zu klein geworden ist. */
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
