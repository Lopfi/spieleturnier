import { error } from '@sveltejs/kit';
import { archivePlayer, updatePlayer } from '#lib/server/db.ts';
import { body, picture, text } from '#lib/server/validate.ts';
import type { RequestHandler } from './$types';

/** Changes the name, the picture, or both. */
export const PUT: RequestHandler = async ({ params, request, locals: { m } }) => {
	const b = await body(request, m);
	const done = updatePlayer(params.id, {
		name: b.name === undefined ? undefined : text(b.name, 30, m.errors.nameMissing),
		picture: picture(b.picture, m)
	});
	if (done === 'taken') error(409, m.errors.nameTaken);
	if (done === 'missing') error(404, m.errors.playerMissing);
	return new Response(null, { status: 204 });
};
export const DELETE: RequestHandler = ({ params, locals: { m } }) => {
	if (!archivePlayer(params.id)) error(404, m.errors.playerMissing);
	return new Response(null, { status: 204 });
};
