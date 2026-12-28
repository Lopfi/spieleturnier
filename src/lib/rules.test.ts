import { describe, expect, it } from 'vitest';
import { addSavedTeam, board, drawSides, emptyData, emptyGame, entrants, matchPoints, pointsFor, standings, tiedAtTop, type Ctx } from './rules.ts';
import type { Game, Match, Result } from './types.ts';

const game = (id: string, o: Partial<Game> = {}): Game => ({ ...emptyGame(), id, name: id, archived: false, ...o });
const res = (v: Record<string, number>): Result[] => Object.entries(v).map(([k, v]) => ({ k, t: k, p: [k], v }));
const match = (o: Partial<Match>): Match => ({ id: 'm', mode: 'team', a: 'A', b: null, rounds: 1, swap: false, combine: 'sum', drawn: false, pick: {}, results: [], snap: null, ...o });
const ranks = (b: ReturnType<typeof board>) => Object.fromEntries(b.map((r) => [r.k, [r.sum, r.rank, r.points]]));

function ctx(): Ctx {
	const d = emptyData();
	d.teams = ['R', 'B'].map((id, color) => ({ id, name: id, color, size: 2 }));
	d.roster = [['r1', 'R'], ['r2', 'R'], ['b1', 'B'], ['b2', 'B']].map(([p, team]) => ({ p, team }));
	return { d, players: d.roster.map((r) => ({ id: r.p, name: r.p, picture: null, archived: false })), games: [game('A'), game('B')] };
}

describe('Points', () => {
	it('spreads points between highest and lowest', () => {
		const s = { type: 'range' as const, max: 10, min: 1, pts: [] };
		expect([1, 2, 3, 4].map((r) => pointsFor(s, r, 4))).toEqual([10, 7, 4, 1]);
	});
	it('uses fixed points per place, then 0', () => {
		const s = { type: 'places' as const, max: 0, min: 0, pts: [5, 3] };
		expect([1, 2, 3].map((r) => pointsFor(s, r, 3))).toEqual([5, 3, 0]);
	});
});

describe('Adding up rounds', () => {
	it('highest total wins, points only for the overall place', () => {
		const b = board(game('A', { entry: 'high' }), [res({ x: 50, y: 40, z: 10 }), res({ x: 5, y: 30, z: 20 })]);
		expect(ranks(b)).toEqual({ y: [70, 1, 10], x: [55, 2, 6], z: [30, 3, 1] });
	});
	it('adds up places, equal totals share the place', () => {
		const b = board(game('A'), [res({ x: 1, y: 2, z: 3 }), res({ y: 1, x: 2, z: 3 })]);
		expect(ranks(b)).toEqual({ x: [3, 1, 10], y: [3, 1, 10], z: [6, 3, 1] });
	});
	it('counts a missing round as the worst result', () => {
		const b = board(game('A'), [res({ x: 1, y: 2, z: 3 }), res({ y: 1, z: 2 })]);
		expect(ranks(b)).toEqual({ x: [3, 1, 10], y: [3, 1, 10], z: [5, 3, 1] });
	});
	it('with perRound, awards points per round and adds them up', () => {
		const score = { type: 'places' as const, max: 0, min: 0, pts: [15, 12, 10] };
		const b = board(game('A', { perRound: true, score }), [res({ x: 1, y: 2, z: 3 }), res({ y: 1, x: 1, z: 3 })]);
		expect(ranks(b)).toEqual({ x: [30, 1, 30], y: [27, 2, 27], z: [20, 3, 20] });
		expect(b[0].got).toEqual([15, 15]);
	});
	it('with perRound, counts a missing round as last place', () => {
		const score = { type: 'places' as const, max: 0, min: 0, pts: [5, 3, 1] };
		const b = board(game('A', { perRound: true, score }), [res({ x: 1, y: 2, z: 3 }), res({ y: 1, z: 2 })]);
		expect(ranks(b)).toEqual({ y: [8, 1, 8], x: [8, 1, 8], z: [4, 3, 4] });
	});
	it('adds nothing when everyone played equally often', () => {
		const b = board(game('A', { entry: 'high' }), [res({ x: 5, y: 9 }), res({ z: 7, w: 1 })]);
		expect(b.map((r) => [r.k, r.sum])).toEqual([['y', 9], ['z', 7], ['x', 5], ['w', 1]]);
	});
});

describe('Two games in parallel', () => {
	const teams = (sizes: number[]): Ctx => {
		const c = ctx();
		c.d.teams = sizes.map((size, i) => ({ id: `T${i}`, name: `T${i}`, color: i, size }));
		c.d.roster = sizes.flatMap((n, i) => Array.from({ length: n }, (_, j) => ({ p: `T${i}p${j}`, team: `T${i}` })));
		return c;
	};
	const split = (c: Ctx, pick: Record<string, 'a' | 'b'>) =>
		c.d.teams.map((t) => c.d.roster.filter((r) => r.team === t.id && pick[r.p] === 'a').length);
	it('splits every team and the total as evenly as possible', () => {
		for (let run = 0; run < 50; run++) {
			const c = teams([3, 3, 3, 2]);
			const pick = drawSides(c, match({ mode: 'split', b: 'B' }));
			const inA = split(c, pick);
			inA.forEach((n, i) => expect(Math.abs(2 * n - c.d.teams[i].size)).toBeLessThanOrEqual(1));
			expect(Math.abs(2 * inA.reduce((s, n) => s + n, 0) - 11)).toBe(1);
		}
	});
	it('respects the player limit and spreads the rest evenly over the teams', () => {
		for (let run = 0; run < 50; run++) {
			const c = teams([4, 4, 4]);
			c.games = [game('A', { maxPlayers: 4 }), game('B')];
			const inA = split(c, drawSides(c, match({ mode: 'split', b: 'B' })));
			expect(inA.reduce((s, n) => s + n, 0)).toBe(4);
			expect(Math.max(...inA) - Math.min(...inA)).toBeLessThanOrEqual(1);
		}
	});
	it('swaps exactly in round 2', () => {
		const c = ctx();
		const m = match({ mode: 'split', b: 'B', rounds: 2, swap: true });
		m.pick = drawSides(c, m);
		const at = (part: 'a' | 'b', r: number) => entrants(c, m, part, r).map((e) => e.p.join());
		expect(at('a', 1)).toEqual(at('b', 0));
		expect(at('b', 1)).toEqual(at('a', 0));
		expect(entrants(c, { ...m, swap: false }, 'a', 1)).toEqual(entrants(c, m, 'a', 0));
	});
	it('awards points per game only after both rounds are played', () => {
		const c = ctx();
		const m = match({ mode: 'split', b: 'B', rounds: 2, swap: true });
		const play = (r: number, first: string) => {
			const part = (p: 'a' | 'b') => entrants(c, m, p, r).map((e) => ({ k: e.k, t: e.t, p: e.p, v: e.k === first ? 1 : 2 }));
			m.results.push({ a: part('a'), b: part('b') });
		};
		play(0, 'R');
		expect(matchPoints(c, m).teams).toEqual({});
		play(1, 'R');
		expect(matchPoints(c, m).teams).toEqual({ R: 20, B: 2 });
		expect(matchPoints(c, { ...m, combine: 'avg' }).teams).toEqual({ R: 10, B: 1 });
		c.d.matches = [m];
		expect(standings(c, 'players').map((s) => s.points)).toEqual([20, 20, 2, 2]);
	});
});

describe('Tie-breaker', () => {
	const teamRes = (c: Ctx, m: ReturnType<typeof match>, order: string[]) =>
		entrants(c, m, 'a', m.results.length).map((e) => ({ k: e.k, t: e.t, p: e.p, v: order.indexOf(e.k) + 1 }));
	function tiedCtx() {
		const c = ctx();
		c.d.teams.push({ id: 'G', name: 'G', color: 2, size: 1 });
		c.d.roster.push({ p: 'g1', team: 'G' });
		c.players.push({ id: 'g1', name: 'g1', picture: null, archived: false });
		// Two games: R and B win one each, G comes last twice
		const m1 = match({ id: 'm1' });
		m1.results = [{ a: teamRes(c, m1, ['R', 'B', 'G']), b: [] }];
		const m2 = match({ id: 'm2' });
		m2.results = [{ a: teamRes(c, m2, ['B', 'R', 'G']), b: [] }];
		c.d.matches = [m1, m2];
		return c;
	}
	it('detects a tie at the top only when everything is played', () => {
		const c = tiedCtx();
		expect(tiedAtTop(c).map((s) => s.id).sort()).toEqual(['B', 'R']);
		c.d.matches.push(match({ id: 'm3' }));
		expect(tiedAtTop(c)).toEqual([]);
	});
	it('lets only the tied play, gives no points and decides the order', () => {
		const c = tiedCtx();
		const tb = match({ id: 'tb', tiebreak: ['R', 'B'] });
		c.d.matches.push(tb);
		expect(entrants(c, tb, 'a', 0).map((e) => e.k)).toEqual(['R', 'B']);
		tb.results = [{ a: teamRes(c, tb, ['B', 'R']), b: [] }];
		expect(matchPoints(c, tb).teams).toEqual({});
		const table = standings(c, 'teams');
		expect(table.map((s) => [s.id, s.points, s.rank])).toEqual([['B', 16, 1], ['R', 16, 2], ['G', 2, 3]]);
		expect(tiedAtTop(c)).toEqual([]);
		// Individual standings follow the teams' tie-breaker
		expect(standings(c, 'players').slice(0, 4).map((s) => s.rank)).toEqual([1, 1, 3, 3]);
	});
	it('adds another round and counts it', () => {
		const b = board(game('A'), [res({ x: 1, y: 2 }), res({ y: 1, x: 2 }), res({ x: 1, y: 2 })]);
		expect(ranks(b)).toEqual({ x: [4, 1, 10], y: [5, 2, 1] });
	});
});

describe('Team library', () => {
	it('adds a saved team with its players and takes them out of their old team', () => {
		const c = ctx();
		addSavedTeam(c.d, { id: 'S', name: 'Saved', color: 5, picture: 'p:fox', members: ['r1', 'x9'], archived: false });
		const added = c.d.teams.at(-1)!;
		expect([added.name, added.color, added.picture, added.saved]).toEqual(['Saved', 5, 'p:fox', 'S']);
		expect(c.d.roster.filter((r) => r.team === added.id).map((r) => r.p)).toEqual(['r1', 'x9']);
	});
});

describe('Languages', () => {
	it('keeps lists as lists and every language has all colour names', async () => {
		const { LANGUAGES, messages } = await import('./i18n/index.ts');
		for (const l of LANGUAGES) {
			const m = messages(l.code);
			expect(Array.isArray(m.colors) && m.colors.length).toBe(12);
			expect(Array.isArray(m.demo.players)).toBe(true);
		}
	});
});
