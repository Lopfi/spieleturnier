import { error } from '@sveltejs/kit';
import { addPlayers } from '#lib/server/db.ts';
import { body, text } from '#lib/server/validate.ts';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ request }) => {
	const { names } = await body(request);
	if (!Array.isArray(names) || !names.length || names.length > 200) error(400, 'Es fehlen Namen');
	return Response.json(addPlayers(names.map((n) => text(n, 30, 'Ein Name'))));
};
