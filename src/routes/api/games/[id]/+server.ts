import { error } from '@sveltejs/kit';
import { archiveGame, updateGame } from '#lib/server/db.ts';
import { body, parseGame } from '#lib/server/validate.ts';
import type { RequestHandler } from './$types';

export const PUT: RequestHandler = async ({ params, request, locals: { m } }) => {
	const game = parseGame(await body(request, m), m);
	if (!updateGame(params.id, game)) error(404, m.errors.gameMissing);
	return Response.json({ ...game, id: params.id, archived: false });
};
export const DELETE: RequestHandler = ({ params, locals: { m } }) => {
	if (!archiveGame(params.id)) error(404, m.errors.gameMissing);
	return new Response(null, { status: 204 });
};
