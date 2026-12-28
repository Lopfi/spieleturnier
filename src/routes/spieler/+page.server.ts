import { listPlayers, listTournaments } from '#lib/server/db.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = () => {
	const all = listTournaments();
	return {
		players: listPlayers().filter((p) => !p.archived).map((p) => ({ ...p, played: all.filter((t) => t.data.roster.some((r) => r.p === p.id)).length }))
	};
};
