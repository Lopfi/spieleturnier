import { listPlayers, listTeams } from '#lib/server/db.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = () => ({
	teams: listTeams().filter((t) => !t.archived),
	players: listPlayers().filter((p) => !p.archived)
});
