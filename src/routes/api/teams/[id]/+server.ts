import { error } from '@sveltejs/kit';
import { archiveTeam, updateTeam } from '#lib/server/db.ts';
import { body, parseTeam } from '#lib/server/validate.ts';
import type { RequestHandler } from './$types';

export const PUT: RequestHandler = async ({ params, request, locals: { m } }) => {
	const team = parseTeam(await body(request, m), m);
	if (!updateTeam(params.id, team)) error(404, m.errors.teamMissing);
	return Response.json({ ...team, id: params.id, archived: false });
};
export const DELETE: RequestHandler = ({ params, locals: { m } }) => {
	if (!archiveTeam(params.id)) error(404, m.errors.teamMissing);
	return new Response(null, { status: 204 });
};
