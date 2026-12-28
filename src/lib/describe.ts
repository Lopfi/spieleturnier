import { L } from './settings.svelte.ts';
import type { GameInput, Score } from './types.ts';

export const scoreText = (s: Score) => (s.type === 'range' ? L().score.rangeText(s.max, s.min) : L().score.placesText(s.pts.join(', ')));
export const gameText = (g: GameInput) => {
	const m = L();
	return [
		m.modes[g.mode], m.kinds[g.entry],
		...(g.rounds === 2 ? [g.perRound ? m.games.twoRoundsPerRound : m.games.twoRounds] : []),
		...(g.maxPlayers ? [m.games.maxPlayersText(g.maxPlayers)] : [])
	].join(', ');
};
