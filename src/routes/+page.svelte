<script lang="ts">
	import { goto, refreshAll } from '$app/navigation';
	import { api } from '#lib/api.ts';
	import ConfirmButton from '#lib/components/ConfirmButton.svelte';
	import Mark from '#lib/components/Mark.svelte';
	import Pawn from '#lib/components/Pawn.svelte';
	import { color, fmt } from '#lib/rules.ts';
	import { attempt } from '#lib/toast.svelte.ts';
	let { data } = $props();
	let name = $state('');
	const create = (body: object, to: string) =>
		attempt(async () => {
			const { id } = await api<{ id: string }>('POST', '/api/turniere', body);
			await goto(`/turnier/${id}${to}`);
		});
	const date = (s: string) => new Date(s).toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Berlin' });
</script>

<svelte:head><title>Spieleturnier</title></svelte:head>

<div class="w stack">
	<div class="top">
		<div class="fields">
			<h1>{data.tournaments.length ? 'Turniere' : 'Wer spielt mit?'}</h1>
			<form class="row" onsubmit={(e) => { e.preventDefault(); create({ name }, '/setup'); }}>
				<input class="grow" required maxlength="50" bind:value={name} aria-label="Name des neuen Turniers" placeholder="Name des neuen Turniers" />
				<button class="p">Turnier anlegen</button>
			</form>
			{#if !data.tournaments.length}<button onclick={() => create({ demo: true }, '')}>Beispielturnier anlegen</button>{/if}
		</div>
		<div class="pawns" aria-hidden="true">{#each [0, 1, 2, 4, 3] as c (c)}<Pawn color={color(c)} />{/each}</div>
	</div>
	{#if data.tournaments.length}
		<div class="panel"><ul class="list">
			{#each data.tournaments as t (t.id)}
				<li>
					<a class="grow" href="/turnier/{t.id}"><h3>{t.name}</h3><span class="mute">{date(t.createdAt)}, {t.players} Spieler, {t.done} von {t.total} Spielen gespielt</span></a>
					{#if t.leaders.length}
						<span class="lead"><Mark i={t.leaders[0].mark} /><b>{t.leaders.map((l) => l.name).join(', ')}</b> {fmt(t.leaders[0].points)} Punkte</span>
					{/if}
					<ConfirmButton label="Löschen" confirm="Wirklich löschen?" onconfirm={() => attempt(async () => { await api('DELETE', `/api/turniere/${t.id}`); await refreshAll(); })} />
				</li>
			{/each}
		</ul></div>
	{/if}
</div>

<style>
	.top { display: flex; flex-wrap: wrap; gap: 20px 40px; align-items: flex-end; justify-content: space-between; }
	.fields { flex: 1 1 320px; }
	form { width: 100%; max-width: 560px; }
	form input { flex-basis: 220px; }
	.pawns { display: flex; align-items: flex-end; height: clamp(110px, 20vw, 190px); }
	.pawns :global(svg) { height: 74%; margin-left: -6px; }
	.pawns :global(svg:nth-child(3)) { height: 100%; }
	li { flex-wrap: wrap; }
	li a { text-decoration: none; flex-basis: 260px; }
	li a:hover h3 { text-decoration: underline; }
	.lead { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
</style>
