<script lang="ts">
	import { scoreText } from '#lib/describe.ts';
	import { gameOf, isDone, parts, roundsText, title } from '#lib/rules.ts';
	import { L } from '#lib/settings.svelte.ts';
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
		[...(m.tiebreak ? [L().tiebreak.noPoints] : []), L().modes[m.mode], ...(m.rounds > 1 ? [`${roundsText(m.rounds)}${m.mode === 'split' && m.swap ? L().setup.withSwap : ''}`] : []), ...(isDone(m) ? [L().setup.played] : locked ? [L().rounds.played(m.results.length, m.rounds)] : [])].join(', ')
	);
	const move = (by: number) => t.commit((d) => { [d.matches[i], d.matches[i + by]] = [d.matches[i + by], d.matches[i]]; });
	const choose = (part: 'a' | 'b', id: string) => t.commit(() => { m[part] = id; m.pick = {}; });
</script>

<li>
	<div class="line">
		<span class="num">{i + 1}</span>
		<div class="grow"><b>{name}</b><br /><span class="mute">{info}</span></div>
		<span class="tools">
			<IconButton icon="up" label={L().common.moveUp(name)} disabled={!i} onclick={() => move(-1)} />
			<IconButton icon="down" label={L().common.moveDown(name)} disabled={i === t.d.matches.length - 1} onclick={() => move(1)} />
			<IconButton icon="edit" label={L().setup.configure(name)} aria-expanded={open} onclick={() => (open = !open)} />
			<IconButton icon="x" label={L().setup.removeFromTournament(name)} onclick={() => t.commit((d) => { d.matches = d.matches.filter((x) => x.id !== m.id); }, L().setup.gameRemoved)} />
		</span>
	</div>
	{#if open}
		<div class="opts">
			{#if locked}
				<p>{L().setup.locked}</p>
			{:else}
				{#if m.mode === 'split'}
					<div class="grid2">
						{#each ['a', 'b'] as const as part (part)}
							<label class="f">{part === 'a' ? L().setup.firstGame : L().setup.secondGame}
								<select value={m[part]} onchange={(e) => choose(part, e.currentTarget.value)}>
									{#if !library.some((g) => g.id === m[part])}<option value={m[part]}>{gameOf(t, m, part).name}</option>{/if}
									{#each library.filter((g) => g.id !== m[part === 'a' ? 'b' : 'a']) as g (g.id)}<option value={g.id}>{g.name}</option>{/each}
								</select>
							</label>
						{/each}
					</div>
				{:else}
					<Segment label={L().games.who} options={[['team', L().modes.team], ['solo', L().modes.solo]]} value={m.mode} onchange={(v) => t.commit(() => (m.mode = v))} />
				{/if}
				<Segment label={L().rounds.label} options={[[1, L().rounds.one], [2, L().rounds.two], ...(m.rounds > 2 ? [[m.rounds, roundsText(m.rounds)] as [number, string]] : [])]} value={m.rounds} onchange={(v) => t.commit(() => (m.rounds = v))} />
				{#if m.mode === 'split' && m.rounds > 1}
					<div class="f">{m.rounds > 2 ? L().setup.fromRoundTwo : L().setup.inRoundTwo}
						<Segment label={L().setup.inRoundTwo} options={[[true, L().setup.swap], [false, L().setup.stay]]} value={m.swap} onchange={(v) => t.commit(() => (m.swap = v))} />
					</div>
				{/if}
			{/if}
			{#if m.mode === 'split'}
				<div class="f">{L().setup.bothGamesPoints}
					<Segment label={L().setup.bothGamesPoints} options={[['sum', L().common.sum], ['avg', L().common.average]]} value={m.combine} onchange={(v) => t.commit(() => (m.combine = v))} />
				</div>
			{/if}
			<p class="mute">{#each parts(m) as p (p)}{gameOf(t, m, p).name}: {scoreText(gameOf(t, m, p).score)}<br />{/each}{L().setup.scoreWhere}</p>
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
