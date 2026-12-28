<script lang="ts">
	import { fmt, gameOf, matchBoard, playerMark, playerName, team } from '#lib/rules.ts';
	import Mark from '#lib/components/Mark.svelte';
	import { useTournament } from '#lib/tournament.svelte.ts';
	import type { Match, Part } from '#lib/types.ts';
	let { m, part }: { m: Match; part: Part } = $props();
	const t = useTournament();
	const game = $derived(gameOf(t, m, part));
	const rows = $derived(matchBoard(t, m, part));
	const rank = $derived(game.entry === 'rank');
	const show = (v: number | null) => (v === null ? '–' : rank ? `${v}.` : fmt(v));
	const all = $derived(m.results.length === 2 ? 'beider Runden' : 'aller Runden');
	const perRound = $derived(!!game.perRound && m.results.length > 1);
	const how = $derived(
		perRound ? 'Jede Runde bringt Punkte für den Platz darin, die Punkte werden addiert.'
		: `${rank ? 'Plätze' : 'Ergebnisse'} ${all} addiert, die ${rank || game.entry === 'low' ? 'kleinste' : 'höchste'} Summe gewinnt.`
	);
	const points = $derived(!m.tiebreak);
</script>

<section class="panel">
	<h2>{game.name}</h2>
	<p class="mute">{how}</p>
	<table>
		<thead><tr><th>Platz</th><th class="name">Name</th>{#each m.results, i}<th>R{i + 1}</th>{/each}{#if !perRound}<th>Summe</th>{/if}{#if points}<th>Punkte</th>{/if}</tr></thead>
		<tbody>
			{#each rows as r (r.k)}
				{const own = $derived(m.mode !== 'solo' ? team(t, r.t) : undefined)}
				<tr>
					<th class="num">{r.rank}</th>
					<td class="name"><Mark i={own ? own.color : playerMark(t, r.k)} /> <b>{own?.name ?? playerName(t, r.k)}</b></td>
					{#each r.rounds as v, i}<td>{show(v)}{#if perRound && r.got[i] !== null}<br /><small class="mute">{fmt(r.got[i]!)} P.</small>{/if}</td>{/each}
					{#if !perRound}<td><b>{fmt(r.sum)}</b></td>{/if}{#if points}<td class="win">{fmt(r.points)}</td>{/if}
				</tr>
			{/each}
		</tbody>
	</table>
</section>

<style>
	p { margin: 6px 0 12px; }
	.name { text-align: left; width: 100%; }
	.num { font-size: 20px; }
	@media (max-width: 480px) { th, td { padding: 8px 5px; font-size: 14px; } }
</style>
