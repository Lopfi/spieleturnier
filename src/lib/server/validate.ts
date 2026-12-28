import { error } from '@sveltejs/kit';
import { MAX_ROUNDS } from '#lib/rules.ts';
import type { GameInput, TournamentData } from '#lib/types.ts';

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => !!v && typeof v === 'object' && !Array.isArray(v);
export async function body(request: Request): Promise<Obj> {
	const v = await request.json().catch(() => null);
	if (!isObj(v)) error(400, 'Ungültige Anfrage');
	return v;
}
export function text(v: unknown, max: number, what: string): string {
	const s = typeof v === 'string' ? v.trim().slice(0, max) : '';
	if (!s) error(400, `${what} fehlt`);
	return s;
}
const num = (v: unknown, lo: number, hi: number, or: number) =>
	typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : or;
const pick = <T extends string>(v: unknown, list: readonly T[]): T => (list.includes(v as T) ? (v as T) : list[0]);

export function parseGame(v: Obj): GameInput {
	const s = isObj(v.score) ? v.score : {};
	return {
		name: text(v.name, 40, 'Der Name des Spiels'),
		maxPlayers: v.maxPlayers == null ? null : Math.round(num(v.maxPlayers, 1, 999, 4)),
		mode: pick(v.mode, ['team', 'solo']),
		entry: pick(v.entry, ['rank', 'high', 'low']),
		rounds: v.rounds === 2 ? 2 : 1,
		perRound: v.rounds === 2 && v.perRound === true,
		combine: pick(v.combine, ['sum', 'avg']),
		score: {
			type: pick(s.type, ['range', 'places']),
			max: num(s.max, -9999, 9999, 10),
			min: num(s.min, -9999, 9999, 1),
			pts: Array.isArray(s.pts) && s.pts.length ? s.pts.slice(0, 40).map((p) => num(p, -9999, 9999, 0)) : [10]
		}
	};
}

/** Prüft den Aufbau, damit eine fehlerhafte Anfrage kein Turnier unlesbar macht. */
export function parseData(v: unknown): TournamentData {
	const list = (x: unknown, ok: (o: Obj) => boolean) => Array.isArray(x) && x.length <= 500 && x.every((o) => isObj(o) && ok(o));
	const str = (x: unknown) => typeof x === 'string';
	const result = (o: Obj) => str(o.k) && Number.isFinite(o.v) && Array.isArray(o.p) && o.p.every(str);
	const good =
		isObj(v) &&
		Number.isInteger(v.size) && (v.size as number) >= 1 &&
		(v.order === 'fixed' || v.order === 'wheel') &&
		list(v.teams, (t) => str(t.id) && str(t.name) && Number.isInteger(t.color) && Number.isInteger(t.size)) &&
		list(v.roster, (r) => str(r.p) && (r.team === null || str(r.team))) &&
		list(v.matches, (m) =>
			str(m.id) && ['team', 'solo', 'split'].includes(m.mode as string) && str(m.a) && (m.b === null || str(m.b)) &&
			Number.isInteger(m.rounds) && (m.rounds as number) >= 1 && (m.rounds as number) <= MAX_ROUNDS &&
			(m.tiebreak === undefined || (Array.isArray(m.tiebreak) && m.tiebreak.every(str))) && isObj(m.pick) && list(m.results, (r) => list(r.a, result) && list(r.b, result)));
	if (!good) error(400, 'Ungültige Turnierdaten');
	return v as unknown as TournamentData;
}
