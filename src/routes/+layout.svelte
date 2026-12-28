<script lang="ts">
	import '@fontsource/lilita-one';
	import '@fontsource-variable/nunito-sans';
	import '../app.css';
	import { untrack } from 'svelte';
	import { page } from '$app/state';
	import PictureDialog from '#lib/components/PictureDialog.svelte';
	import { L, prefs } from '#lib/settings.svelte.ts';
	import { toast } from '#lib/toast.svelte.ts';
	let { data, children } = $props();
	// Settings of this device come from its cookie. Applied before anything renders, so the server renders the right language.
	untrack(() => Object.assign(prefs, data.prefs));
	const links = $derived([['/', L().nav.tournaments], ['/players', L().nav.players], ['/teams', L().nav.teams], ['/games', L().nav.games], ['/settings', L().nav.settings]]);
	const here = (href: string) => (href === '/' ? page.url.pathname === '/' || page.url.pathname.startsWith('/tournament/') : page.url.pathname === href);
</script>

<header class="w">
	<a class="brand" href="/">{L().app.name}</a>
	<nav aria-label={L().nav.main}>
		{#each links as [href, label] (href)}<a {href} aria-current={here(href) ? 'page' : undefined}>{label}</a>{/each}
	</nav>
</header>
<main>{@render children()}</main>
<PictureDialog />
<div role="status">
	{#if toast.text}
		<div class="toast">
			<span>{toast.text}</span>
			{#if toast.undo}<button onclick={() => { toast.undo?.(); toast.text = ''; }}>{L().common.undo}</button>{/if}
		</div>
	{/if}
</div>

<style>
	header { display: flex; flex-wrap: wrap; gap: 4px 20px; align-items: center; padding-block: 12px; }
	.brand { font: 23px var(--display); margin-right: auto; text-decoration: none; }
	nav { display: flex; flex-wrap: wrap; gap: 4px; margin-inline: -12px; }
	nav a { padding: 10px 12px; font-weight: 800; text-decoration: none; border-radius: 10px; }
	nav a:hover { background: var(--soft); }
	nav a[aria-current] { text-decoration: underline; text-decoration-thickness: 3px; text-underline-offset: 6px; }
	main { min-height: 80vh; }
	.toast {
		position: fixed; left: 50%; bottom: 20px; transform: translateX(-50%); z-index: 9; display: flex; gap: 14px; align-items: center;
		width: max-content; max-width: calc(100vw - 32px); padding: 10px 18px; border-radius: 12px; background: var(--ink); color: var(--bg); font-weight: 700;
	}
	.toast button { border-color: currentColor; }
	.toast button:hover { background: transparent; }
</style>
