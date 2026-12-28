import { addDemo, addTournament } from '#lib/server/db.ts';
import { prefs } from '#lib/settings.svelte.ts';
import { body, text } from '#lib/server/validate.ts';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ request, locals }) => {
	const { m } = locals;
	const b = await body(request, m);
	// Team names of the demo come from the rules, which read the language from prefs. Set it right before the synchronous call.
	if (b.demo) Object.assign(prefs, locals.prefs);
	return Response.json({ id: b.demo ? addDemo(m) : addTournament(text(b.name, 50, m.errors.tournamentName)) }, { status: 201 });
};
