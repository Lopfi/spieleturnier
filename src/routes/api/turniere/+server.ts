import { addDemo, addTournament } from '#lib/server/db.ts';
import { body, text } from '#lib/server/validate.ts';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ request }) => {
	const b = await body(request);
	return Response.json({ id: b.demo ? addDemo() : addTournament(text(b.name, 50, 'Der Name des Turniers')) }, { status: 201 });
};
