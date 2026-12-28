import { KINDS, MODES } from './rules.ts';
import type { GameInput, Score } from './types.ts';

export const scoreText = (s: Score) => (s.type === 'range' ? `${s.max} bis ${s.min} Punkte` : `${s.pts.join(', ')} Punkte`);
export const gameText = (g: GameInput) =>
	[MODES[g.mode], KINDS[g.entry], ...(g.rounds === 2 ? [g.perRound ? 'zwei Runden, Punkte je Runde' : 'zwei Runden'] : []), ...(g.maxPlayers ? [`höchstens ${g.maxPlayers} Spieler`] : [])].join(', ');
