<script lang="ts">
	import type { Picture } from '#lib/pictures.ts';
	import { choosePicture } from '#lib/picker.svelte.ts';
	import Avatar from './Avatar.svelte';
	/** Shows a picture; clicking it opens the chooser. label is read out to screen readers. */
	let { picture, name, color, size = 44, square = false, label, onchange }: {
		picture: Picture | undefined; name: string; color?: string; size?: number; square?: boolean; label: string; onchange: (p: Picture) => void;
	} = $props();
	async function open() {
		const p = await choosePicture({ current: picture, name, color, square });
		if (p !== undefined && p !== (picture ?? null)) onchange(p);
	}
</script>

<button type="button" class="pic" aria-label={label} title={label} onclick={open}>
	<Avatar {picture} {name} {color} {size} {square} />
	<span class="pen" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 20l1-5L16 4l4 4L9 19z" /></svg></span>
</button>

<style>
	.pic { position: relative; padding: 0; border: 0; min-height: 0; border-radius: 50%; background: none; flex: none; }
	.pic:hover { background: none; filter: brightness(0.94); }
	.pen { position: absolute; right: -3px; bottom: -3px; width: 20px; height: 20px; border-radius: 50%; background: var(--pri); color: var(--onpri); display: grid; place-items: center; border: 2px solid var(--panel); }
	.pen svg { width: 11px; height: 11px; fill: none; stroke: currentColor; stroke-width: 3; stroke-linejoin: round; }
</style>
