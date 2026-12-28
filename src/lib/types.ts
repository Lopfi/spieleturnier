import type { Picture } from './pictures.ts';

export type ScoreType = 'range' | 'places';
export interface Score {
	/** range: evenly spread between max and min, places: fixed points per place */
	type: ScoreType;
	max: number;
	min: number;
	pts: number[];
}
export type Combine = 'sum' | 'avg';
/** How a round result is entered: finishing order, or a number where the highest or lowest wins */
export type EntryKind = 'rank' | 'high' | 'low';
export type Mode = 'team' | 'solo';
export type Part = 'a' | 'b';

export interface Player {
	id: string;
	name: string;
	picture: Picture;
	archived: boolean;
}
/** A team saved in the team library, to reuse in later tournaments */
export interface SavedTeam {
	id: string;
	name: string;
	/** Index into COLORS, which also picks the team's shape */
	color: number;
	picture: Picture;
	/** Player ids of the usual line-up */
	members: string[];
	archived: boolean;
}
export type SavedTeamInput = Omit<SavedTeam, 'id' | 'archived'>;

export interface GameInput {
	name: string;
	maxPlayers: number | null;
	mode: Mode;
	entry: EntryKind;
	rounds: number;
	/** With two rounds: award points in every round and add them up, instead of only for the overall place */
	perRound?: boolean;
	score: Score;
	combine: Combine;
}
export interface Game extends GameInput {
	id: string;
	archived: boolean;
}

/** A team inside one tournament */
export interface Team {
	id: string;
	name: string;
	color: number;
	size: number;
	picture?: Picture;
	/** Id in the team library, if the team was taken from there or saved to it */
	saved?: string | null;
}
/** Result of one entrant in one round. v is the place or the number reached. */
export interface Result {
	k: string;
	t: string | null;
	p: string[];
	v: number;
}
export type Round = Record<Part, Result[]>;
export interface Match {
	id: string;
	mode: Mode | 'split';
	a: string;
	b: string | null;
	rounds: number;
	/** From round 2 on, the groups swap the two parallel games */
	swap: boolean;
	/** Only for two parallel games: how their points are combined */
	combine: Combine;
	drawn: boolean;
	pick: Record<string, Part>;
	results: Round[];
	/** Tie-breaker: only these teams or players play, it gives no points, its result breaks the tie */
	tiebreak?: string[];
	/** The games as they were at the first result, so later changes don't rewrite old tournaments */
	snap: { a: Game; b: Game | null } | null;
}
export interface TournamentData {
	size: number;
	order: 'fixed' | 'wheel';
	teams: Team[];
	roster: { p: string; team: string | null }[];
	matches: Match[];
	picture?: Picture;
}
export interface Tournament {
	id: string;
	name: string;
	rev: number;
	createdAt: string;
	data: TournamentData;
}
