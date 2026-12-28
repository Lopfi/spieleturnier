import { error } from '@sveltejs/kit';
import { getTournament, listGames, listPlayers } from '#lib/server/db.ts';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = ({ params }) => {
	const tournament = getTournament(params.id);
	if (!tournament) error(404, 'Dieses Turnier wurde gelöscht oder der Link stimmt nicht.');
	return { tournament, players: listPlayers(), games: listGames() };
};
