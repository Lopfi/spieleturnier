<script lang="ts">
	import { api } from '#lib/api.ts';
	import { emptyGame, KINDS, MODES } from '#lib/rules.ts';
	import { attempt } from '#lib/toast.svelte.ts';
	import type { Game, GameInput } from '#lib/types.ts';
	import IconButton from './IconButton.svelte';
	import ScoreEditor from './ScoreEditor.svelte';
	import Segment from './Segment.svelte';

	let { onsaved, others = [] }: { onsaved: (g: Game) => void; others?: Game[] } = $props();
	let dialog: HTMLDialogElement;
	let id = $state<string | null>(null);
	let g = $state<GameInput>(emptyGame());
	let forAll = $state(false);
	let busy = $state(false);

	export function open(game?: Game) {
		id = game?.id ?? null;
		g = game ? structuredClone($state.snapshot(game)) : emptyGame();
		forAll = false;
		dialog.showModal();
	}
	async function save(e: SubmitEvent) {
		e.preventDefault();
		busy = true;
		const ok = await attempt(async () => {
			const saved = await api<Game>(id ? 'PUT' : 'POST', id ? `/api/spiele/${id}` : '/api/spiele', g);
			if (forAll) for (const o of others) if (o.id !== saved.id) await api('PUT', `/api/spiele/${o.id}`, { ...o, score: g.score });
			onsaved(saved);
		});
		busy = false;
		if (ok) dialog.close();
	}
</script>

<dialog bind:this={dialog} aria-labelledby="game-title">
	<form onsubmit={save}>
		<div class="row"><h2 class="grow" id="game-title">{id ? 'Spiel bearbeiten' : 'Neues Spiel'}</h2><IconButton icon="x" label="Schließen" onclick={() => dialog.close()} /></div>
		<div class="fields">
			<div class="grid2">
				<label class="f">Name<input required maxlength="40" bind:value={g.name} /></label>
				<label class="f">Höchstens Spieler gleichzeitig<input type="number" min="1" max="999" placeholder="Beliebig viele" bind:value={g.maxPlayers} /></label>
			</div>
			<div class="f">Wer tritt an?<Segment label="Wer tritt an?" options={[['team', MODES.team], ['solo', MODES.solo]]} value={g.mode} onchange={(v) => (g.mode = v)} /></div>
			<div class="f">
				Was trägst du nach dem Spiel ein?
				<Segment label="Art des Ergebnisses" options={[['rank', KINDS.rank], ['high', KINDS.high], ['low', KINDS.low]]} value={g.entry} onchange={(v) => (g.entry = v)} />
			</div>
			<div class="f">
				Runden
				<Segment label="Runden" options={[[1, 'Eine Runde'], [2, 'Zwei Runden']]} value={g.rounds} onchange={(v) => (g.rounds = v)} />
			</div>
			{#if g.rounds === 2}
				<div class="f">
					Punkte gibt es
					<Segment label="Punkte gibt es" options={[[false, 'Für den Gesamtplatz'], [true, 'In jeder Runde']]} value={!!g.perRound} onchange={(v) => (g.perRound = v)} />
					<p class="mute">
						{#if g.perRound}Jede Runde bringt die Punkte unten für den Platz in dieser Runde. Die Punkte beider Runden werden addiert.
						{:else}{g.entry === 'rank' ? 'Die Plätze beider Runden werden addiert. Die kleinste Summe gewinnt.' : 'Die Zahlen beider Runden werden addiert.'} Punkte gibt es erst für den Gesamtplatz.{/if}
					</p>
				</div>
			{/if}
			<h3>Punkteverteilung</h3>
			<ScoreEditor bind:score={g.score} />
			{#if others.some((o) => o.id !== id)}
				<label class="check"><input type="checkbox" bind:checked={forAll} />Diese Punkte für alle Spiele übernehmen</label>
			{/if}
			{#if g.mode === 'solo'}
				<div class="f">
					Wenn mehrere aus einem Team Punkte holen
					<Segment label="Teampunkte" options={[['sum', 'Zusammenzählen'], ['avg', 'Durchschnitt nehmen']]} value={g.combine} onchange={(v) => (g.combine = v)} />
				</div>
			{/if}
			<div class="row"><button class="p" disabled={busy}>Spiel speichern</button><button type="button" onclick={() => dialog.close()}>Abbrechen</button></div>
		</div>
	</form>
</dialog>

<style>
	dialog { width: min(680px, calc(100vw - 24px)); }
	form { display: grid; gap: 18px; }
	.check { display: flex; gap: 10px; align-items: center; font-weight: 700; min-height: 44px; }
	.check input { width: 22px; min-height: 22px; accent-color: var(--pri); }
</style>
