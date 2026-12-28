<script lang="ts">
	import { onMount, untrack } from 'svelte';
	import { page } from '$app/state';
	import Avatar from '#lib/components/Avatar.svelte';
	import IconButton from '#lib/components/IconButton.svelte';
	import { color } from '#lib/rules.ts';
	import { L } from '#lib/settings.svelte.ts';
	import { provideTournament, TournamentState } from '#lib/tournament.svelte.ts';
	let { data, children } = $props();
	const t = untrack(() => new TournamentState(structuredClone(data)));
	provideTournament(t);
	onMount(() => {
		const timer = setInterval(() => t.sync(), 3000);
		return () => clearInterval(timer);
	});
	const tabs = $derived([[`/tournament/${t.id}`, L().tournament.dashboard], [`/tournament/${t.id}/play`, L().tournament.play], [`/tournament/${t.id}/setup`, L().tournament.setup]]);
</script>

<svelte:head><title>{t.name}</title></svelte:head>
<div class="w bar">
	<span class="name">{#if t.d.picture}<Avatar picture={t.d.picture} name={t.name} size={36} square color={color(3)} />{/if}<strong>{t.name}</strong></span>
	<IconButton icon="undo" label={L().common.undo} disabled={!t.canUndo} onclick={() => t.undo()} />
	<nav aria-label={L().tournament.nav}>
		{#each tabs as [href, label] (href)}<a {href} aria-current={page.url.pathname === href ? 'page' : undefined}>{label}</a>{/each}
	</nav>
</div>
{@render children()}

<style>
	.bar { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 12px; }
	.name { margin-right: auto; display: flex; gap: 10px; align-items: center; }
	strong { font-size: 18px; overflow-wrap: anywhere; }
	nav { display: flex; gap: 4px; background: var(--soft); border-radius: 12px; padding: 4px; }
	nav a { padding: 8px 14px; border-radius: 9px; font-weight: 800; text-decoration: none; }
	nav a[aria-current] { background: var(--pri); color: var(--onpri); }
</style>
