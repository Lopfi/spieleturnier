<script lang="ts">
	import { isImage, PRESETS, shrink, validPicture, type Picture } from '#lib/pictures.ts';
	import { picker } from '#lib/picker.svelte.ts';
	import { L } from '#lib/settings.svelte.ts';
	import Avatar from './Avatar.svelte';
	import IconButton from './IconButton.svelte';
	import Segment from './Segment.svelte';

	let dialog: HTMLDialogElement;
	let tab = $state<'presets' | 'link' | 'upload'>('presets');
	let chosen = $state<Picture>(null);
	let link = $state('');
	let linkBroken = $state(false);
	let busy = $state(false);
	let problem = $state('');

	$effect(() => {
		if (!picker.open || dialog.open) return;
		chosen = picker.current;
		link = picker.current?.startsWith('http') ? picker.current : '';
		tab = picker.current?.startsWith('http') ? 'link' : picker.current?.startsWith('data:') ? 'upload' : 'presets';
		problem = '';
		dialog.showModal();
	});
	function finish(p: Picture | undefined) {
		picker.open = false;
		picker.done?.(p);
		picker.done = null;
		if (dialog.open) dialog.close();
	}
	function useLink() {
		const p = validPicture(link.trim());
		if (!p || !p.startsWith('http')) return void (problem = L().pictures.badLink);
		problem = '';
		linkBroken = false;
		chosen = p;
	}
	async function upload(e: Event & { currentTarget: HTMLInputElement }) {
		const file = e.currentTarget.files?.[0];
		e.currentTarget.value = '';
		if (!file) return;
		busy = true;
		problem = '';
		try {
			chosen = await shrink(file);
		} catch {
			problem = L().pictures.badFile;
		}
		busy = false;
	}
</script>

<dialog bind:this={dialog} aria-labelledby="pic-title" onclose={() => picker.open && finish(undefined)}>
	<div class="row"><h2 class="grow" id="pic-title">{L().pictures.title}</h2><IconButton icon="x" label={L().common.close} onclick={() => finish(undefined)} /></div>
	<div class="preview">
		<Avatar picture={linkBroken && chosen === link ? null : chosen} name={picker.name} color={picker.color} size={96} square={picker.square} />
		<div>
			<b>{picker.name}</b>
			<p class="mute">{chosen ? (isImage(chosen) ? (chosen.startsWith('data:') ? L().pictures.fromUpload : L().pictures.fromLink) : L().pictures.fromPreset) : L().pictures.none}</p>
		</div>
	</div>
	<Segment label={L().pictures.source} options={[['presets', L().pictures.presets], ['link', L().pictures.link], ['upload', L().pictures.upload]]} value={tab} onchange={(v) => { tab = v; problem = ''; }} />
	{#if tab === 'presets'}
		<div class="grid" role="listbox" aria-label={L().pictures.presets}>
			{#each PRESETS as p (p.id)}
				<button type="button" role="option" aria-selected={chosen === `p:${p.id}`} aria-label={p.id} onclick={() => (chosen = `p:${p.id}`)}>
					<Avatar picture="p:{p.id}" name={p.id} size={44} />
				</button>
			{/each}
		</div>
	{:else if tab === 'link'}
		<form class="row" onsubmit={(e) => { e.preventDefault(); useLink(); }}>
			<input class="grow" type="url" inputmode="url" placeholder="https://…" bind:value={link} aria-label={L().pictures.linkLabel} />
			<button>{L().pictures.useLink}</button>
		</form>
		<p class="mute">{L().pictures.linkHint}</p>
		{#if chosen === link && link}<img class="probe" src={link} alt="" onerror={() => (linkBroken = true)} onload={() => (linkBroken = false)} />{/if}
		{#if linkBroken && chosen === link}<p class="warn">{L().pictures.linkFailed}</p>{/if}
	{:else}
		<label class="btn upload">{busy ? L().pictures.working : L().pictures.chooseFile}<input type="file" accept="image/*" onchange={upload} disabled={busy} /></label>
		<p class="mute">{L().pictures.uploadHint}</p>
	{/if}
	{#if problem}<p class="warn" role="alert">{problem}</p>{/if}
	<div class="row">
		<button class="p" onclick={() => finish(chosen)}>{L().common.save}</button>
		{#if picker.current || chosen}<button onclick={() => finish(null)}>{L().pictures.remove}</button>{/if}
		<button onclick={() => finish(undefined)}>{L().common.cancel}</button>
	</div>
</dialog>

<style>
	dialog { width: min(560px, calc(100vw - 24px)); }
	dialog[open] { display: grid; gap: 16px; }
	.preview { display: flex; gap: 16px; align-items: center; }
	.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(56px, 1fr)); grid-auto-rows: 56px; gap: 8px 6px; max-height: 280px; overflow-y: auto; padding: 4px; }
	.grid button { width: 56px; height: 56px; min-height: 0; padding: 0; justify-self: center; border: 3px solid transparent; border-radius: 50%; }
	.grid button[aria-selected='true'] { border-color: var(--ink); }
	.probe { display: none; }
	.upload { position: relative; justify-self: start; }
	.upload input { position: absolute; inset: 0; opacity: 0; cursor: pointer; }
</style>
