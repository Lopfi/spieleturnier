import { error } from '@sveltejs/kit';
import { archivePlayer, renamePlayer } from '#lib/server/db.ts';
import { body, text } from '#lib/server/validate.ts';
import type { RequestHandler } from './$types';

export const PUT: RequestHandler = async ({ params, request }) => {
	const done = renamePlayer(params.id, text((await body(request)).name, 30, 'Der Name'));
	if (done === 'taken') error(409, 'Diesen Namen gibt es schon');
	if (done === 'missing') error(404, 'Spieler nicht gefunden');
	return new Response(null, { status: 204 });
};
export const DELETE: RequestHandler = ({ params }) => {
	if (!archivePlayer(params.id)) error(404, 'Spieler nicht gefunden');
	return new Response(null, { status: 204 });
};
