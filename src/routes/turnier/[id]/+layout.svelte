<script lang="ts">
	import { onMount, untrack } from 'svelte';
	import { page } from '$app/state';
	import IconButton from '#lib/components/IconButton.svelte';
	import { provideTournament, TournamentState } from '#lib/tournament.svelte.ts';
	let { data, children } = $props();
	const t = untrack(() => new TournamentState(structuredClone(data)));
	provideTournament(t);
	onMount(() => {
		const timer = setInterval(() => t.sync(), 3000);
		return () => clearInterval(timer);
	});
	const tabs = $derived([[`/turnier/${t.id}`, 'Dashboard'], [`/turnier/${t.id}/spielen`, 'Spielen'], [`/turnier/${t.id}/setup`, 'Setup']]);
</script>

<svelte:head><title>{t.name}</title></svelte:head>
<div class="w bar">
	<strong>{t.name}</strong>
	<IconButton icon="undo" label="Rückgängig" disabled={!t.canUndo} onclick={() => t.undo()} />
	<nav aria-label="Turnier">
		{#each tabs as [href, label] (href)}<a {href} aria-current={page.url.pathname === href ? 'page' : undefined}>{label}</a>{/each}
	</nav>
</div>
{@render children()}

<style>
	.bar { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 12px; }
	strong { margin-right: auto; font-size: 18px; overflow-wrap: anywhere; }
	nav { display: flex; gap: 4px; background: var(--soft); border-radius: 12px; padding: 4px; }
	nav a { padding: 8px 14px; border-radius: 9px; font-weight: 800; text-decoration: none; }
	nav a[aria-current] { background: var(--pri); color: var(--onpri); }
</style>
