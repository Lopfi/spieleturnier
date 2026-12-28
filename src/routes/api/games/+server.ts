import { addGame } from '#lib/server/db.ts';
import { body, parseGame } from '#lib/server/validate.ts';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ request, locals: { m } }) =>
	Response.json(addGame(parseGame(await body(request, m), m)), { status: 201 });
