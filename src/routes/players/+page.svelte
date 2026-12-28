<script lang="ts">
	import { refreshAll } from '$app/navigation';
	import { api } from '#lib/api.ts';
	import AddPlayers from '#lib/components/AddPlayers.svelte';
	import ConfirmButton from '#lib/components/ConfirmButton.svelte';
	import PictureButton from '#lib/components/PictureButton.svelte';
	import type { Picture } from '#lib/pictures.ts';
	import { color } from '#lib/rules.ts';
	import { L } from '#lib/settings.svelte.ts';
	import { attempt } from '#lib/toast.svelte.ts';
	let { data } = $props();
	async function rename(id: string, el: HTMLInputElement, old: string) {
		const name = el.value.trim();
		if (!name || name === old) return void (el.value = old);
		if (!(await attempt(() => api('PUT', `/api/players/${id}`, { name })))) el.value = old;
		await refreshAll();
	}
	const setPicture = (id: string, picture: Picture) =>
		attempt(async () => { await api('PUT', `/api/players/${id}`, { picture }); await refreshAll(); });
</script>

<svelte:head><title>{L().players.title}</title></svelte:head>

<div class="w stack">
	<h1>{L().players.title}</h1>
	<section class="panel fields">
		<AddPlayers onadded={() => refreshAll()} />
		{#if data.players.length}
			<ul class="list">
				{#each data.players as p, i (p.id)}
					<li>
						<PictureButton picture={p.picture} name={p.name} color={color(i)} label={L().pictures.changeFor(p.name)} onchange={(pic) => setPicture(p.id, pic)} />
						<input class="grow" value={p.name} maxlength="30" aria-label={L().players.nameOf(p.name)} onchange={(e) => rename(p.id, e.currentTarget, p.name)} />
						<span class="mute count">{L().players.played(p.played)}</span>
						<ConfirmButton label={L().common.delete} confirm={L().common.really} onconfirm={() => attempt(async () => { await api('DELETE', `/api/players/${p.id}`); await refreshAll(); })} />
					</li>
				{/each}
			</ul>
			<p class="mute">{L().players.deletedHint}</p>
		{:else}
			<p>{L().players.emptyHint}</p>
		{/if}
	</section>
</div>

<style>
	ul { width: 100%; }
	li { flex-wrap: wrap; }
	li input { flex-basis: 160px; }
	.count { min-width: 78px; text-align: right; }
</style>
