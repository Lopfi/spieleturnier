import { getContext, setContext } from 'svelte';
import type { Ctx } from './rules.ts';
import { say } from './toast.svelte.ts';
import type { Game, Player, Tournament, TournamentData } from './types.ts';

interface Loaded { tournament: Tournament; players: Player[]; games: Game[] }

/** Das geöffnete Turnier: ändern, rückgängig machen, speichern und mit anderen Geräten abgleichen. */
export class TournamentState implements Ctx {
	id: string;
	name = $state('');
	d = $state() as TournamentData;
	players = $state.raw<Player[]>([]);
	games = $state.raw<Game[]>([]);
	#rev = 0;
	#dirty = false;
	#saving = false;
	#past = $state.raw<string[]>([]);
	canUndo = $derived(this.#past.length > 0);

	constructor(l: Loaded) {
		this.id = l.tournament.id;
		this.#take(l);
	}
	#take(l: Loaded) {
		this.name = l.tournament.name;
		this.d = l.tournament.data;
		this.#rev = l.tournament.rev;
		this.players = l.players;
		this.games = l.games;
		this.#past = [];
	}
	#dump = () => JSON.stringify({ name: this.name, d: this.d });

	commit(change: (d: TournamentData) => void, message = '') {
		this.#past = [...this.#past.slice(-59), this.#dump()];
		change(this.d);
		void this.#save();
		if (message) say(message, () => this.undo());
	}
	undo() {
		const last = this.#past.at(-1);
		if (!last) return;
		this.#past = this.#past.slice(0, -1);
		({ name: this.name, d: this.d } = JSON.parse(last));
		void this.#save();
	}

	async #save() {
		this.#dirty = true;
		if (this.#saving) return;
		this.#saving = true;
		while (this.#dirty) {
			this.#dirty = false;
			const res = await fetch(`/api/turniere/${this.id}`, {
				method: 'PUT',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({ rev: this.#rev, name: this.name, data: this.d })
			}).catch(() => null);
			if (res?.ok) this.#rev = (await res.json()).rev;
			else if (res?.status === 409) {
				this.#dirty = false;
				this.#take(await res.json());
				say('Jemand anderes hat gleichzeitig gespeichert. Bitte wiederhole deinen letzten Schritt.');
			} else {
				// Änderung bleibt vorgemerkt, sync() versucht es erneut
				this.#dirty = true;
				say(res ? 'Speichern hat nicht geklappt. Neuer Versuch läuft.' : 'Keine Verbindung. Gespeichert wird, sobald sie wieder da ist.');
				break;
			}
		}
		this.#saving = false;
	}
	/** Holt Änderungen anderer Geräte. Eigene ungespeicherte Änderungen haben Vorrang. */
	async sync() {
		if (this.#saving) return;
		if (this.#dirty) return this.#save();
		const rev = this.#rev;
		const res = await fetch(`/api/turniere/${this.id}?rev=${rev}`).catch(() => null);
		if (res?.status !== 200) return;
		const loaded = await res.json();
		if (!this.#dirty && !this.#saving && rev === this.#rev) this.#take(loaded);
	}

	addPlayersToLibrary(list: Player[]) {
		const ids = new Set(list.map((p) => p.id));
		this.players = [...this.players.filter((p) => !ids.has(p.id)), ...list];
	}
	addGameToLibrary(game: Game) {
		this.games = [...this.games.filter((g) => g.id !== game.id), game];
	}
}

const KEY = Symbol('turnier');
export const provideTournament = (t: TournamentState) => setContext(KEY, t);
export const useTournament = () => getContext<TournamentState>(KEY);
