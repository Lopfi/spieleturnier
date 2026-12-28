import { error } from '@sveltejs/kit';
import { deleteTournament, getRev, getTournament, listGames, listPlayers, listTeams, saveTournament } from '#lib/server/db.ts';
import { body, parseData, text } from '#lib/server/validate.ts';
import type { RequestHandler } from './$types';

const full = (id: string) => ({ tournament: getTournament(id), players: listPlayers(), games: listGames(), teams: listTeams() });

/** Other screens ask regularly with their revision and only get data when something changed. */
export const GET: RequestHandler = ({ params, url, locals: { m } }) => {
	const rev = getRev(params.id);
	if (rev === undefined) error(404, m.errors.tournamentMissing);
	if (String(rev) === url.searchParams.get('rev')) return new Response(null, { status: 204 });
	return Response.json(full(params.id));
};
export const PUT: RequestHandler = async ({ params, request, locals: { m } }) => {
	const b = await body(request, m);
	const rev = Number(b.rev);
	if (saveTournament(params.id, rev, text(b.name, 50, m.errors.nameMissing), parseData(b.data, m))) return Response.json({ rev: rev + 1 });
	if (getRev(params.id) === undefined) error(404, m.errors.tournamentMissing);
	return Response.json(full(params.id), { status: 409 });
};
export const DELETE: RequestHandler = ({ params, locals: { m } }) => {
	if (!deleteTournament(params.id)) error(404, m.errors.tournamentMissing);
	return new Response(null, { status: 204 });
};
