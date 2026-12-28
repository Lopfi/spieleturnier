<script lang="ts">
	import { refreshAll } from '$app/navigation';
	import { api } from '#lib/api.ts';
	import ConfirmButton from '#lib/components/ConfirmButton.svelte';
	import GameDialog from '#lib/components/GameDialog.svelte';
	import { gameText, scoreText } from '#lib/describe.ts';
	import { L } from '#lib/settings.svelte.ts';
	import { attempt } from '#lib/toast.svelte.ts';
	let { data } = $props();
	let dialog: GameDialog;
</script>

<svelte:head><title>{L().games.title}</title></svelte:head>

<div class="w stack">
	<div class="row"><h1 class="grow">{L().games.title}</h1><button class="p" onclick={() => dialog.open()}>{L().games.new}</button></div>
	<section class="panel">
		{#if data.games.length}
			<ul class="list">
				{#each data.games as g (g.id)}
					<li>
						<div class="grow"><h3>{g.name}</h3><span class="mute">{gameText(g)}</span><br /><b>{scoreText(g.score)}</b></div>
						<button onclick={() => dialog.open(g)}>{L().common.edit}</button>
						<ConfirmButton label={L().common.delete} confirm={L().common.really} onconfirm={() => attempt(async () => { await api('DELETE', `/api/games/${g.id}`); await refreshAll(); })} />
					</li>
				{/each}
			</ul>
			<p class="mute">{L().games.changesHint}</p>
		{:else}
			<p>{L().games.emptyHint}</p>
		{/if}
	</section>
</div>
<GameDialog bind:this={dialog} others={data.games} onsaved={() => refreshAll()} />

<style>
	li { flex-wrap: wrap; }
	li .grow { flex-basis: 260px; }
</style>
