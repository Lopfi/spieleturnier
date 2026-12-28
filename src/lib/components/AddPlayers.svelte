<script lang="ts">
	import { api } from '#lib/api.ts';
	import { L } from '#lib/settings.svelte.ts';
	import { attempt } from '#lib/toast.svelte.ts';
	import type { Player } from '#lib/types.ts';
	let { onadded }: { onadded: (p: Player[]) => void | Promise<void> } = $props();
	let text = $state('');
	let form: HTMLFormElement;
	async function add(e: SubmitEvent) {
		e.preventDefault();
		const seen = new Map<string, string>();
		for (const s of text.split(/[\n,;]+/).map((s) => s.trim())) if (s && !seen.has(s.toLowerCase())) seen.set(s.toLowerCase(), s);
		if (!seen.size) return;
		const sent = text;
		text = '';
		const ok = await attempt(async () => onadded(await api<Player[]>('POST', '/api/players', { names: [...seen.values()] })));
		if (!ok && !text) text = sent;
	}
	function key(e: KeyboardEvent) {
		if (e.key !== 'Enter' || e.shiftKey || e.isComposing) return;
		e.preventDefault();
		form.requestSubmit();
	}
</script>

<form class="row" bind:this={form} onsubmit={add}>
	<textarea class="grow" rows="1" bind:value={text} onkeydown={key} aria-label={L().players.addLabel} placeholder={L().players.addPlaceholder}></textarea>
	<button class="p">{L().common.add}</button>
</form>

<style>
	form { width: 100%; align-items: stretch; }
	textarea { flex-basis: 220px; }
</style>
