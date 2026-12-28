<script lang="ts">
	import { scoreText } from '#lib/describe.ts';
	import { gameOf, isDone, MODES, parts, roundsText, title } from '#lib/rules.ts';
	import { useTournament } from '#lib/tournament.svelte.ts';
	import type { Game, Match } from '#lib/types.ts';
	import IconButton from './IconButton.svelte';
	import Segment from './Segment.svelte';

	let { m, i, library }: { m: Match; i: number; library: Game[] } = $props();
	const t = useTournament();
	let open = $state(false);
	const name = $derived(title(t, m));
	const locked = $derived(m.results.length > 0);
	const info = $derived(
		[...(m.tiebreak ? ['Stechen ohne Punkte'] : []), MODES[m.mode], ...(m.rounds > 1 ? [`${roundsText(m.rounds)}${m.mode === 'split' && m.swap ? ' mit Tausch' : ''}`] : []), ...(isDone(m) ? ['gespielt'] : locked ? [`${m.results.length} von ${m.rounds} Runden gespielt`] : [])].join(', ')
	);
	const move = (by: number) => t.commit((d) => { [d.matches[i], d.matches[i + by]] = [d.matches[i + by], d.matches[i]]; });
	const choose = (part: 'a' | 'b', id: string) => t.commit(() => { m[part] = id; m.pick = {}; });
</script>

<li>
	<div class="line">
		<span class="num">{i + 1}</span>
		<div class="grow"><b>{name}</b><br /><span class="mute">{info}</span></div>
		<span class="tools">
			<IconButton icon="up" label="{name} nach oben" disabled={!i} onclick={() => move(-1)} />
			<IconButton icon="down" label="{name} nach unten" disabled={i === t.d.matches.length - 1} onclick={() => move(1)} />
			<IconButton icon="edit" label="{name} einstellen" aria-expanded={open} onclick={() => (open = !open)} />
			<IconButton icon="x" label="{name} aus dem Turnier nehmen" onclick={() => t.commit((d) => { d.matches = d.matches.filter((x) => x.id !== m.id); }, 'Spiel entfernt')} />
		</span>
	</div>
	{#if open}
		<div class="opts">
			{#if locked}
				<p>Für dieses Spiel gibt es schon Ergebnisse. Lösch sie zuerst unter „Spielen“, um Runden oder Spiele zu ändern.</p>
			{:else}
				{#if m.mode === 'split'}
					<div class="grid2">
						{#each ['a', 'b'] as const as part (part)}
							<label class="f">{part === 'a' ? 'Erstes Spiel' : 'Zweites Spiel'}
								<select value={m[part]} onchange={(e) => choose(part, e.currentTarget.value)}>
									{#if !library.some((g) => g.id === m[part])}<option value={m[part]}>{gameOf(t, m, part).name}</option>{/if}
									{#each library.filter((g) => g.id !== m[part === 'a' ? 'b' : 'a']) as g (g.id)}<option value={g.id}>{g.name}</option>{/each}
								</select>
							</label>
						{/each}
					</div>
				{:else}
					<Segment label="Wer tritt an?" options={[['team', MODES.team], ['solo', MODES.solo]]} value={m.mode} onchange={(v) => t.commit(() => (m.mode = v))} />
				{/if}
				<Segment label="Runden" options={[[1, 'Eine Runde'], [2, 'Zwei Runden'], ...(m.rounds > 2 ? [[m.rounds, `${m.rounds} Runden`] as [number, string]] : [])]} value={m.rounds} onchange={(v) => t.commit(() => (m.rounds = v))} />
				{#if m.mode === 'split' && m.rounds > 1}
					<div class="f">{m.rounds > 2 ? 'Ab der zweiten Runde' : 'In der zweiten Runde'}
						<Segment label="Zweite Runde" options={[[true, 'Gruppen tauschen das Spiel'], [false, 'Gruppen bleiben']]} value={m.swap} onchange={(v) => t.commit(() => (m.swap = v))} />
					</div>
				{/if}
			{/if}
			{#if m.mode === 'split'}
				<div class="f">Punkte aus beiden Spielen
					<Segment label="Punkte aus beiden Spielen" options={[['sum', 'Zusammenzählen'], ['avg', 'Durchschnitt nehmen']]} value={m.combine} onchange={(v) => t.commit(() => (m.combine = v))} />
				</div>
			{/if}
			<p class="mute">{#each parts(m) as p (p)}{gameOf(t, m, p).name}: {scoreText(gameOf(t, m, p).score)}<br />{/each}Die Punkteverteilung änderst du unter „Spiele“.</p>
		</div>
	{/if}
</li>

<style>
	li { border-top: 1px solid var(--line); padding: 12px 0; }
	li:first-child { border: 0; }
	.line { display: flex; gap: 10px; align-items: center; }
	.num { font-size: 20px; min-width: 24px; }
	.tools { display: flex; flex: none; }
	.opts { display: grid; gap: 14px; background: var(--soft); border-radius: 14px; padding: 16px; margin-top: 10px; }
	.opts :global([role='group']) { background: var(--panel); }
	@media (max-width: 480px) { .line { flex-wrap: wrap; } .line .grow { flex-basis: 70%; } .tools { margin-left: 24px; } }
</style>
