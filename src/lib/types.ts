export type ScoreType = 'range' | 'places';
export interface Score {
	/** range: gleichmäßig zwischen max und min, places: feste Punkte je Platz */
	type: ScoreType;
	max: number;
	min: number;
	pts: number[];
}
export type Combine = 'sum' | 'avg';
/** Wie ein Rundenergebnis eingetragen wird: Reihenfolge, höchste oder niedrigste Zahl gewinnt */
export type EntryKind = 'rank' | 'high' | 'low';
export type Mode = 'team' | 'solo';
export type Part = 'a' | 'b';

export interface Player {
	id: string;
	name: string;
	archived: boolean;
}
export interface GameInput {
	name: string;
	maxPlayers: number | null;
	mode: Mode;
	entry: EntryKind;
	rounds: number;
	/** Bei zwei Runden: Punkte für jede Runde vergeben und addieren statt nur für den Gesamtplatz */
	perRound?: boolean;
	score: Score;
	combine: Combine;
}
export interface Game extends GameInput {
	id: string;
	archived: boolean;
}

export interface Team {
	id: string;
	name: string;
	color: number;
	size: number;
}
/** Ergebnis eines Teilnehmers in einer Runde. v ist der Platz oder die erreichte Zahl. */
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
	/** Runde 2: Die Gruppen tauschen die beiden parallelen Spiele */
	swap: boolean;
	/** Nur bei zwei parallelen Spielen: wie deren Punkte verrechnet werden */
	combine: Combine;
	drawn: boolean;
	pick: Record<string, Part>;
	results: Round[];
	/** Stechen: nur diese Teams oder Spieler treten an, es gibt keine Punkte, das Ergebnis löst den Gleichstand auf */
	tiebreak?: string[];
	/** Stand der Spiele bei der ersten Wertung, damit spätere Änderungen alte Turniere nicht verschieben */
	snap: { a: Game; b: Game | null } | null;
}
export interface TournamentData {
	size: number;
	order: 'fixed' | 'wheel';
	teams: Team[];
	roster: { p: string; team: string | null }[];
	matches: Match[];
}
export interface Tournament {
	id: string;
	name: string;
	rev: number;
	createdAt: string;
	data: TournamentData;
}
