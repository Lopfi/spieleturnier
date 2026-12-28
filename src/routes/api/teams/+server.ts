import { addTeam } from '#lib/server/db.ts';
import { body, parseTeam } from '#lib/server/validate.ts';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ request, locals: { m } }) =>
	Response.json(addTeam(parseTeam(await body(request, m), m)), { status: 201 });
