import { error } from '@sveltejs/kit';
import { addPlayers } from '#lib/server/db.ts';
import { body, text } from '#lib/server/validate.ts';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ request, locals: { m } }) => {
	const { names } = await body(request, m);
	if (!Array.isArray(names) || !names.length || names.length > 200) error(400, m.errors.namesMissing);
	return Response.json(addPlayers(names.map((n) => text(n, 30, m.errors.nameMissing))));
};
