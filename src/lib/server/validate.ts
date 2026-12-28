import { error } from '@sveltejs/kit';
import type { Messages } from '#lib/i18n/index.ts';
import { validPicture } from '#lib/pictures.ts';
import { MAX_ROUNDS } from '#lib/rules.ts';
import type { GameInput, SavedTeamInput, TournamentData } from '#lib/types.ts';

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => !!v && typeof v === 'object' && !Array.isArray(v);
const str = (x: unknown): x is string => typeof x === 'string';

export async function body(request: Request, m: Messages): Promise<Obj> {
	const v = await request.json().catch(() => null);
	if (!isObj(v)) error(400, m.errors.badRequest);
	return v;
}
/** A trimmed, shortened text. Fails with the message `missing` if it is empty. */
export function text(v: unknown, max: number, missing: string): string {
	const s = str(v) ? v.trim().slice(0, max) : '';
	if (!s) error(400, missing);
	return s;
}
/** A picture field: undefined if absent, null to remove, otherwise a checked picture. */
export function picture(v: unknown, m: Messages) {
	if (v === undefined) return undefined;
	if (v === null || v === '') return null;
	const p = validPicture(v);
	if (!p) error(400, m.errors.badPicture);
	return p;
}
const num = (v: unknown, lo: number, hi: number, or: number) =>
	typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : or;
const pick = <T extends string>(v: unknown, list: readonly T[]): T => (list.includes(v as T) ? (v as T) : list[0]);

export function parseGame(v: Obj, m: Messages): GameInput {
	const s = isObj(v.score) ? v.score : {};
	return {
		name: text(v.name, 40, m.errors.gameName),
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

export function parseTeam(v: Obj, m: Messages): SavedTeamInput {
	return {
		name: text(v.name, 24, m.errors.teamName),
		color: Math.round(num(v.color, 0, 11, 0)),
		picture: picture(v.picture, m) ?? null,
		members: Array.isArray(v.members) ? [...new Set(v.members.filter(str))].slice(0, 50) : []
	};
}

/** Checks the structure, so a broken request can't make a tournament unreadable. */
export function parseData(v: unknown, m: Messages): TournamentData {
	const list = (x: unknown, ok: (o: Obj) => boolean) => Array.isArray(x) && x.length <= 500 && x.every((o) => isObj(o) && ok(o));
	const pic = (x: unknown) => x === undefined || x === null || validPicture(x) !== null;
	const result = (o: Obj) => str(o.k) && Number.isFinite(o.v) && Array.isArray(o.p) && o.p.every(str);
	const good =
		isObj(v) &&
		Number.isInteger(v.size) && (v.size as number) >= 1 &&
		(v.order === 'fixed' || v.order === 'wheel') &&
		pic(v.picture) &&
		list(v.teams, (t) => str(t.id) && str(t.name) && Number.isInteger(t.color) && Number.isInteger(t.size) && pic(t.picture) && (t.saved == null || str(t.saved))) &&
		list(v.roster, (r) => str(r.p) && (r.team === null || str(r.team))) &&
		list(v.matches, (x) =>
			str(x.id) && ['team', 'solo', 'split'].includes(x.mode as string) && str(x.a) && (x.b === null || str(x.b)) &&
			Number.isInteger(x.rounds) && (x.rounds as number) >= 1 && (x.rounds as number) <= MAX_ROUNDS &&
			(x.tiebreak === undefined || (Array.isArray(x.tiebreak) && x.tiebreak.every(str))) && isObj(x.pick) &&
			list(x.results, (r) => list(r.a, result) && list(r.b, result)));
	if (!good) error(400, m.errors.badData);
	return v as unknown as TournamentData;
}
