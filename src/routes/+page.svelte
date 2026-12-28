<script lang="ts">
	import { goto, refreshAll } from '$app/navigation';
	import { api } from '#lib/api.ts';
	import Avatar from '#lib/components/Avatar.svelte';
	import ConfirmButton from '#lib/components/ConfirmButton.svelte';
	import Mark from '#lib/components/Mark.svelte';
	import Pawn from '#lib/components/Pawn.svelte';
	import { color, fmt } from '#lib/rules.ts';
	import { L, locale } from '#lib/settings.svelte.ts';
	import { attempt } from '#lib/toast.svelte.ts';
	let { data } = $props();
	let name = $state('');
	const create = (body: object, to: string) =>
		attempt(async () => {
			const { id } = await api<{ id: string }>('POST', '/api/tournaments', body);
			await goto(`/tournament/${id}${to}`);
		});
	const date = (s: string) => new Date(s).toLocaleDateString(locale(), { day: 'numeric', month: 'long', year: 'numeric' });
</script>

<svelte:head><title>{L().app.name}</title></svelte:head>

<div class="w stack">
	<div class="top">
		<div class="fields">
			<h1>{data.tournaments.length ? L().home.title : L().home.empty}</h1>
			<form class="row" onsubmit={(e) => { e.preventDefault(); create({ name }, '/setup'); }}>
				<input class="grow" required maxlength="50" bind:value={name} aria-label={L().home.newName} placeholder={L().home.newName} />
				<button class="p">{L().home.create}</button>
			</form>
			{#if !data.tournaments.length}<button onclick={() => create({ demo: true }, '')}>{L().home.demo}</button>{/if}
		</div>
		<div class="pawns" aria-hidden="true">{#each [0, 1, 2, 4, 3] as c (c)}<Pawn color={color(c)} />{/each}</div>
	</div>
	{#if data.tournaments.length}
		<div class="panel"><ul class="list">
			{#each data.tournaments as t (t.id)}
				<li>
					<a class="grow item" href="/tournament/{t.id}">
						<Avatar picture={t.picture} name={t.name} size={52} square color={color(3)} />
						<span><h3>{t.name}</h3><span class="mute">{L().home.summary(date(t.createdAt), t.players, t.done, t.total)}</span></span>
					</a>
					{#if t.leaders.length}
						<span class="lead"><Mark i={t.leaders[0].mark} /><b>{t.leaders.map((l) => l.name).join(', ')}</b> {L().common.points(fmt(t.leaders[0].points))}</span>
					{/if}
					<ConfirmButton label={L().common.delete} confirm={L().common.reallyDelete} onconfirm={() => attempt(async () => { await api('DELETE', `/api/tournaments/${t.id}`); await refreshAll(); })} />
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
	.item { text-decoration: none; flex-basis: 260px; display: flex; gap: 14px; align-items: center; }
	.item:hover h3 { text-decoration: underline; }
	.lead { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
</style>
