import { error } from '@sveltejs/kit';
import { deleteTournament, getRev, getTournament, listGames, listPlayers, saveTournament } from '#lib/server/db.ts';
import { body, parseData, text } from '#lib/server/validate.ts';
import type { RequestHandler } from './$types';

const full = (id: string) => ({ tournament: getTournament(id), players: listPlayers(), games: listGames() });

/** Andere Bildschirme fragen regelmäßig mit ihrem Stand nach und bekommen nur bei Änderungen Daten. */
export const GET: RequestHandler = ({ params, url }) => {
	const rev = getRev(params.id);
	if (rev === undefined) error(404, 'Turnier nicht gefunden');
	if (String(rev) === url.searchParams.get('rev')) return new Response(null, { status: 204 });
	return Response.json(full(params.id));
};
export const PUT: RequestHandler = async ({ params, request }) => {
	const b = await body(request);
	const rev = Number(b.rev);
	if (saveTournament(params.id, rev, text(b.name, 50, 'Der Name'), parseData(b.data))) return Response.json({ rev: rev + 1 });
	if (getRev(params.id) === undefined) error(404, 'Turnier nicht gefunden');
	return Response.json(full(params.id), { status: 409 });
};
export const DELETE: RequestHandler = ({ params }) => {
	if (!deleteTournament(params.id)) error(404, 'Turnier nicht gefunden');
	return new Response(null, { status: 204 });
};
