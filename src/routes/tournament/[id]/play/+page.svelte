<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import Board from '#lib/components/Board.svelte';
	import ConfirmButton from '#lib/components/ConfirmButton.svelte';
	import GameWheel from '#lib/components/GameWheel.svelte';
	import RoundEntry from '#lib/components/RoundEntry.svelte';
	import Segment from '#lib/components/Segment.svelte';
	import { currentMatch, inWheel, isDone, MAX_ROUNDS, parts, roundsText, title } from '#lib/rules.ts';
	import { L } from '#lib/settings.svelte.ts';
	import { useTournament } from '#lib/tournament.svelte.ts';

	const t = useTournament();
	let wheel: GameWheel;
	const base = $derived(`/tournament/${t.id}`);
	const m = $derived(t.d.matches.find((x) => x.id === page.url.searchParams.get('game')) ?? currentMatch(t.d));
	const show = (id: string) => goto(`${base}/play${id ? `?game=${id}` : ''}`, { reset: false });
	/** Chosen tab, only for the game it was chosen in. TOTAL is the overall ranking. */
	const TOTAL = -1;
	let chosen = $state<{ id: string; tab: number } | null>(null);
	/** After saving: the next open round, or the overall ranking */
	const next = (x: { results: unknown[]; rounds: number }) => (x.results.length >= x.rounds ? (x.rounds > 1 ? TOTAL : 0) : x.results.length);
	const tab = $derived.by(() => {
		if (!m) return 0;
		const c = chosen?.id === m.id ? chosen.tab : null;
		if (c === TOTAL ? isDone(m) && m.rounds > 1 : c !== null && c <= m.results.length && c < m.rounds) return c!;
		return next(m);
	});
	const tabs = $derived<[number, string][]>(!m ? [] : [
		...Array.from({ length: Math.min(m.results.length + 1, m.rounds) }, (_, i): [number, string] => [i, L().rounds.round(i + 1)]),
		...(isDone(m) && m.rounds > 1 ? [[TOTAL, L().play.overall] as [number, string]] : [])
	]);
	function saved() {
		if (!m) return;
		if (m.rounds === 1) return void goto(base);
		chosen = { id: m.id, tab: next(m) };
		void show(m.id);
		scrollTo({ top: 0 });
	}
	const setRounds = (by: number) => {
		const id = m?.id;
		t.commit((d) => { const x = d.matches.find((o) => o.id === id); if (x) x.rounds += by; }, by > 0 ? L().play.roundAdded : L().play.roundRemoved);
		if (m) chosen = { id: m.id, tab: next(m) };
	};
	const clear = () => { const id = m?.id; t.commit((d) => { const x = d.matches.find((o) => o.id === id); if (x) { x.results = []; x.snap = null; } }, L().play.resultDeleted); };
</script>

{#snippet picker()}
	<label class="f pick">{L().play.chooseGame}
		<select value={m?.id ?? ''} onchange={(e) => show(e.currentTarget.value)}>
			{#if !m}<option value="">{L().common.choose}</option>{/if}
			{#each t.d.matches as x (x.id)}<option value={x.id}>{title(t, x)}{isDone(x) ? L().play.playedSuffix : ''}</option>{/each}
		</select>
	</label>
{/snippet}

{#if !t.d.matches.length || !t.d.roster.length}
	<div class="w empty"><h1>{L().play.nothingTitle}</h1><p>{L().play.nothingText}</p><a class="btn p" href="{base}/setup">{L().dashboard.setUp}</a></div>
{:else if !m}
	<div class="w empty">
		{#if inWheel(t.d).length}<h1>{L().dashboard.whichNext}</h1><button class="p" onclick={() => wheel.open()}>{L().dashboard.spinWheel}</button>
		{:else}<h1>{L().dashboard.allPlayed}</h1><a class="btn p" href={base}>{L().play.toFinal}</a>{/if}
		{@render picker()}
	</div>
{:else}
	<div class="w stack">
		<div class="row title"><div class="grow"><h1>{title(t, m)}</h1><p>{L().modes[m.mode]}{m.rounds > 1 ? `, ${roundsText(m.rounds)}` : ''}</p></div>{@render picker()}</div>
		{#if m.rounds > 1}<div><Segment label={L().rounds.label} options={tabs} value={tab} onchange={(v) => (chosen = { id: m.id, tab: v })} /></div>{/if}
		{#if tab === TOTAL}
			<div class="two">{#each parts(m) as part (part)}<Board {m} {part} />{/each}</div>
			<div class="row"><a class="btn p" href={base}>{L().play.toDashboard}</a></div>
		{:else}
			{#key `${m.id}-${tab}`}<RoundEntry {m} round={tab} onsaved={saved} />{/key}
		{/if}
		{#if isDone(m) && m.rounds < MAX_ROUNDS}
			<div class="panel more">
				<div class="grow"><h2>{L().play.tooQuick}</h2><p class="mute">{L().play.tooQuickHint}</p></div>
				<button onclick={() => setRounds(1)}>{L().play.anotherRound}</button>
			</div>
		{/if}
		{#if m.results.length}
			<div class="row">
				<ConfirmButton label={L().play.deleteResult} confirm={L().common.reallyDelete} onconfirm={clear} />
				{#if !isDone(m)}<button onclick={() => setRounds(-1)}>{L().play.dropRound(m.rounds)}</button>{/if}
			</div>
		{/if}
	</div>
{/if}
<GameWheel bind:this={wheel} />

<style>
	.title { align-items: flex-end; gap: 16px; }
	.title .grow { flex-basis: 280px; }
	.title p { margin-top: 6px; }
	.pick { flex: 0 1 300px; }
	.more { display: flex; flex-wrap: wrap; gap: 12px 24px; align-items: center; }
	.more .grow { flex-basis: 280px; }
	.more p { margin-top: 4px; }
</style>
