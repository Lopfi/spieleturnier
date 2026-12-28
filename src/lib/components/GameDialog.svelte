<script lang="ts">
	import { api } from '#lib/api.ts';
	import { emptyGame } from '#lib/rules.ts';
	import { L } from '#lib/settings.svelte.ts';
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
			const saved = await api<Game>(id ? 'PUT' : 'POST', id ? `/api/games/${id}` : '/api/games', g);
			if (forAll) for (const o of others) if (o.id !== saved.id) await api('PUT', `/api/games/${o.id}`, { ...o, score: g.score });
			onsaved(saved);
		});
		busy = false;
		if (ok) dialog.close();
	}
</script>

<dialog bind:this={dialog} aria-labelledby="game-title">
	<form onsubmit={save}>
		<div class="row"><h2 class="grow" id="game-title">{id ? L().games.edit : L().games.new}</h2><IconButton icon="x" label={L().common.close} onclick={() => dialog.close()} /></div>
		<div class="fields">
			<div class="grid2">
				<label class="f">{L().games.name}<input required maxlength="40" bind:value={g.name} /></label>
				<label class="f">{L().games.maxPlayers}<input type="number" min="1" max="999" placeholder={L().games.anyNumber} bind:value={g.maxPlayers} /></label>
			</div>
			<div class="f">{L().games.who}<Segment label={L().games.who} options={[['team', L().modes.team], ['solo', L().modes.solo]]} value={g.mode} onchange={(v) => (g.mode = v)} /></div>
			<div class="f">
				{L().games.entry}
				<Segment label={L().games.entry} options={[['rank', L().kinds.rank], ['high', L().kinds.high], ['low', L().kinds.low]]} value={g.entry} onchange={(v) => (g.entry = v)} />
			</div>
			<div class="f">
				{L().rounds.label}
				<Segment label={L().rounds.label} options={[[1, L().rounds.one], [2, L().rounds.two]]} value={g.rounds} onchange={(v) => (g.rounds = v)} />
			</div>
			{#if g.rounds === 2}
				<div class="f">
					{L().games.pointsWhen}
					<Segment label={L().games.pointsWhen} options={[[false, L().games.forTotal], [true, L().games.everyRound]]} value={!!g.perRound} onchange={(v) => (g.perRound = v)} />
					<p class="mute">{g.perRound ? L().games.everyRoundHint : L().games.forTotalHint(g.entry === 'rank')}</p>
				</div>
			{/if}
			<h3>{L().score.title}</h3>
			<ScoreEditor bind:score={g.score} />
			{#if others.some((o) => o.id !== id)}
				<label class="check"><input type="checkbox" bind:checked={forAll} />{L().games.forAll}</label>
			{/if}
			{#if g.mode === 'solo'}
				<div class="f">
					{L().games.teamPoints}
					<Segment label={L().games.teamPoints} options={[['sum', L().common.sum], ['avg', L().common.average]]} value={g.combine} onchange={(v) => (g.combine = v)} />
				</div>
			{/if}
			<div class="row"><button class="p" disabled={busy}>{L().games.save}</button><button type="button" onclick={() => dialog.close()}>{L().common.cancel}</button></div>
		</div>
	</form>
</dialog>

<style>
	dialog { width: min(680px, calc(100vw - 24px)); }
	form { display: grid; gap: 18px; }
	.check { display: flex; gap: 10px; align-items: center; font-weight: 700; min-height: 44px; }
	.check input { width: 22px; min-height: 22px; accent-color: var(--pri); }
</style>
