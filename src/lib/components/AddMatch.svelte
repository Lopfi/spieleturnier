<script lang="ts">
	import { uid } from '#lib/rules.ts';
	import { L } from '#lib/settings.svelte.ts';
	import { useTournament } from '#lib/tournament.svelte.ts';
	import type { Game, Match } from '#lib/types.ts';
	import GameDialog from './GameDialog.svelte';
	import Segment from './Segment.svelte';

	/** tiebreak: tied teams or players. Then a tie-breaker with a single game is created. */
	let { tiebreak, onadded }: { tiebreak?: string[]; onadded?: (m: Match) => void } = $props();
	const t = useTournament();
	let gameDialog: GameDialog;
	const library = $derived(t.games.filter((g) => !g.archived).sort((a, b) => a.name.localeCompare(b.name, 'de')));

	let kind = $state<'one' | 'split'>('one');
	const split = $derived(kind === 'split' && !tiebreak);
	let a = $state('');
	let b = $state('');
	function add(game: Game, second: Game | null = null) {
		const m: Match = {
			id: uid(), mode: second ? 'split' : game.mode, a: game.id, b: second?.id ?? null,
			rounds: tiebreak ? 1 : Math.max(game.rounds, second?.rounds ?? 1),
			swap: true, combine: 'sum', drawn: !!tiebreak, pick: {}, results: [], snap: null,
			...(tiebreak ? { tiebreak: [...tiebreak] } : {})
		};
		t.commit((d) => void d.matches.push(m), tiebreak ? L().tiebreak.added : L().setup.gameAdded(second ? `${game.name}${L().common.and}${second.name}` : game.name));
		a = b = '';
		onadded?.(m);
	}
	function submit(e: SubmitEvent) {
		e.preventDefault();
		const first = library.find((g) => g.id === a);
		const second = library.find((g) => g.id === b);
		if (first && !split) add(first);
		else if (first && second && first !== second) add(first, second);
	}
</script>

<form class="adder" onsubmit={submit}>
	{#if !tiebreak}<Segment label={L().setup.kind} options={[['one', L().setup.oneGame], ['split', L().modes.split]]} value={kind} onchange={(v) => (kind = v)} />{/if}
	{#if library.length}
		<div class="row bottom">
			<label class="f grow">{split ? L().setup.firstGame : L().setup.game}<select required bind:value={a}><option value="">{L().common.choose}</option>{#each library as g (g.id)}<option value={g.id}>{g.name}</option>{/each}</select></label>
			{#if split}
				<label class="f grow">{L().setup.secondGame}<select required bind:value={b}><option value="">{L().common.choose}</option>{#each library.filter((g) => g.id !== a) as g (g.id)}<option value={g.id}>{g.name}</option>{/each}</select></label>
			{/if}
			<button class="p">{tiebreak ? L().tiebreak.start : L().setup.addToTournament}</button>
		</div>
		{#if split && library.length < 2}<p class="mute">{L().setup.needTwoGames}</p>{/if}
	{/if}
	<div class="row"><button type="button" onclick={() => gameDialog.open()}>{L().games.create}</button></div>
</form>
<GameDialog bind:this={gameDialog} onsaved={(g) => { t.addGameToLibrary(g); if (!split) add(g); else if (!a) a = g.id; else b = g.id; }} />

<style>
	.adder { width: 100%; display: grid; gap: 14px; }
	.bottom { align-items: flex-end; }
	.bottom label { flex-basis: 200px; }
</style>
