<script lang="ts">
	import { initials, isImage, preset, type Picture } from '#lib/pictures.ts';
	/** color: background when there is no picture. square: rounded square instead of a circle (tournaments). */
	let { picture, name, color = '#8a7f9c', size = 36, square = false }: { picture: Picture | undefined; name: string; color?: string; size?: number | string; square?: boolean } = $props();
	const p = $derived(preset(picture ?? null));
	let broken = $state<string | null>(null);
	const img = $derived(isImage(picture ?? null) && broken !== picture ? picture : null);
</script>

<span class={["av", { square }]} style:--s={typeof size === "number" ? `${size}px` : size} style:background={p ? p.bg : img ? 'var(--soft)' : color} aria-hidden="true">
	{#if img}<img src={img} alt="" loading="lazy" referrerpolicy="no-referrer" onerror={() => (broken = img)} />
	{:else if p}<span class="emoji">{p.emoji}</span>
	{:else}<span class="ini">{initials(name)}</span>{/if}
</span>

<style>
	.av { width: var(--s); height: var(--s); border-radius: 50%; flex: none; display: inline-grid; place-items: center; overflow: hidden; vertical-align: middle; }
	.square { border-radius: 22%; }
	img { width: 100%; height: 100%; object-fit: cover; display: block; }
	.emoji { font-size: calc(var(--s) * 0.6); line-height: 1; }
	.ini { color: #fff; font-weight: 800; font-size: calc(var(--s) * 0.4); line-height: 1; letter-spacing: -0.02em; }
</style>
