<script lang="ts">
	import { fmt, gameOf, matchBoard, playerMark, playerName, playerPicture, team } from '#lib/rules.ts';
	import { L, prefs } from '#lib/settings.svelte.ts';
	import { useTournament } from '#lib/tournament.svelte.ts';
	import type { Match, Part } from '#lib/types.ts';
	import Avatar from './Avatar.svelte';
	import Mark from './Mark.svelte';
	let { m, part }: { m: Match; part: Part } = $props();
	const t = useTournament();
	const game = $derived(gameOf(t, m, part));
	const rows = $derived(matchBoard(t, m, part));
	const rank = $derived(game.entry === 'rank');
	const show = (v: number | null) => (v === null ? '–' : rank ? `${v}.` : fmt(v));
	const perRound = $derived(!!game.perRound && m.results.length > 1);
	const how = $derived(perRound ? L().board.perRound : L().board.summed(rank, game.entry === 'low', m.results.length));
	/** A tie-breaker gives no points */
	const points = $derived(!m.tiebreak);
</script>

<section class="panel">
	<h2>{game.name}</h2>
	<p class="mute">{how}</p>
	<table>
		<thead><tr><th>{L().board.place}</th><th class="name">{L().board.name}</th>{#each m.results, i}<th>{L().board.roundShort(i + 1)}</th>{/each}{#if !perRound}<th>{L().board.total}</th>{/if}{#if points}<th>{L().board.points}</th>{/if}</tr></thead>
		<tbody>
			{#each rows as r (r.k)}
				{const own = $derived(m.mode !== 'solo' ? team(t, r.t) : undefined)}
				{const name = $derived(own?.name ?? playerName(t, r.k))}
				{const picture = $derived(own ? own.picture : playerPicture(t, r.k))}
				<tr>
					<th class="num">{r.rank}</th>
					<td class="name"><span class="who">{#if prefs.pictures && picture}<Avatar {picture} {name} size={28} />{/if}<Mark i={own ? own.color : playerMark(t, r.k)} /> <b>{name}</b></span></td>
					{#each r.rounds as v, i}<td>{show(v)}{#if perRound && r.got[i] !== null}<br /><small class="mute">{L().board.pointsShort(fmt(r.got[i]!))}</small>{/if}</td>{/each}
					{#if !perRound}<td><b>{fmt(r.sum)}</b></td>{/if}{#if points}<td class="win">{fmt(r.points)}</td>{/if}
				</tr>
			{/each}
		</tbody>
	</table>
</section>

<style>
	p { margin: 6px 0 12px; }
	.name { text-align: left; width: 100%; }
	.who { display: inline-flex; gap: 6px; align-items: center; }
	.num { font-size: 20px; }
	@media (max-width: 480px) { th, td { padding: 8px 5px; font-size: 14px; } }
</style>
