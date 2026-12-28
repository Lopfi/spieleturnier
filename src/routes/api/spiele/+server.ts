import { addGame } from '#lib/server/db.ts';
import { body, parseGame } from '#lib/server/validate.ts';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ request }) => Response.json(addGame(parseGame(await body(request))), { status: 201 });
