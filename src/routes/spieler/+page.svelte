<script lang="ts">
	import { refreshAll } from '$app/navigation';
	import { api } from '#lib/api.ts';
	import AddPlayers from '#lib/components/AddPlayers.svelte';
	import ConfirmButton from '#lib/components/ConfirmButton.svelte';
	import { attempt } from '#lib/toast.svelte.ts';
	let { data } = $props();
	async function rename(id: string, el: HTMLInputElement, old: string) {
		const name = el.value.trim();
		if (!name || name === old) return void (el.value = old);
		if (!(await attempt(() => api('PUT', `/api/spieler/${id}`, { name })))) el.value = old;
		await refreshAll();
	}
</script>

<svelte:head><title>Spieler</title></svelte:head>

<div class="w stack">
	<h1>Spieler</h1>
	<section class="panel fields">
		<AddPlayers onadded={() => refreshAll()} />
		{#if data.players.length}
			<ul class="list">
				{#each data.players as p (p.id)}
					<li>
						<input class="grow" value={p.name} maxlength="30" aria-label="Name von {p.name}" onchange={(e) => rename(p.id, e.currentTarget, p.name)} />
						<span class="mute count">{p.played === 1 ? '1 Turnier' : `${p.played} Turniere`}</span>
						<ConfirmButton label="Löschen" confirm="Wirklich?" onconfirm={() => attempt(async () => { await api('DELETE', `/api/spieler/${p.id}`); await refreshAll(); })} />
					</li>
				{/each}
			</ul>
			<p class="mute">Gelöschte Spieler bleiben in bestehenden Turnieren erhalten.</p>
		{:else}
			<p>Trag oben alle ein, die bei euch mitspielen. Du kannst sie dann in jedem Turnier auswählen.</p>
		{/if}
	</section>
</div>

<style>
	ul { width: 100%; }
	.count { min-width: 78px; text-align: right; }
</style>
