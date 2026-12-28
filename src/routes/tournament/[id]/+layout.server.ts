import { error } from '@sveltejs/kit';
import { getTournament, listGames, listPlayers, listTeams } from '#lib/server/db.ts';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = ({ params, locals: { m } }) => {
	const tournament = getTournament(params.id);
	if (!tournament) error(404, m.errors.tournamentGone);
	return { tournament, players: listPlayers(), games: listGames(), teams: listTeams() };
};
