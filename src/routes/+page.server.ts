import { listGames, listPlayers, listTournaments } from '#lib/server/db.ts';
import { isDone, standings } from '#lib/rules.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = () => {
	const players = listPlayers();
	const games = listGames();
	return {
		tournaments: listTournaments().map(({ id, name, createdAt, data }) => {
			const top = standings({ d: data, players, games }, data.teams.length ? 'teams' : 'players');
			const done = data.matches.filter(isDone).length;
			return {
				id, name, createdAt, picture: data.picture ?? null, players: data.roster.length, total: data.matches.length, done,
				leaders: done ? top.filter((s) => s.rank === 1) : []
			};
		})
	};
};
