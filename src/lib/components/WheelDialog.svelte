<script lang="ts">
	import { color } from '#lib/rules.ts';
	import { L, still as stillPref } from '#lib/settings.svelte.ts';
	import IconButton from './IconButton.svelte';

	type Item = { id: string; name: string };
	interface Props {
		title: string;
		items: Item[];
		/** What the next draw is for, null when there is nothing left to draw */
		hint: string | null;
		/** Applies the draw and returns the text to show */
		ondraw: (item: Item) => string;
		many?: boolean;
	}
	let { title, items, hint, ondraw, many = false }: Props = $props();

	let dialog: HTMLDialogElement;
	let shown = $state.raw<Item[]>([]);
	let angle = $state(0);
	let ms = $state(0);
	let busy = $state(false);
	let message = $state('');
	let run = 0;

	export function open() {
		reset();
		message = '';
		dialog.showModal();
	}
	function reset() {
		shown = items;
		ms = 0;
		angle = 0;
	}
	const wait = (t: number) => new Promise((r) => setTimeout(r, t));
	async function spin(all: boolean) {
		const me = ++run;
		const still = stillPref();
		busy = true;
		do {
			reset();
			message = '';
			await wait(60); // draw the start position before the spin begins
			const n = shown.length;
			const i = Math.floor(Math.random() * n);
			ms = still ? 0 : all ? 2200 : 4200;
			angle = 360 * (all ? 4 : 7) - 360 * ((i + 0.15 + 0.7 * Math.random()) / n);
			await wait(ms + 60);
			if (me !== run) return;
			message = ondraw(shown[i]);
			if (all && items.length && hint !== null) await wait(still ? 0 : 1100);
			if (me !== run) return;
		} while (all && items.length && hint !== null);
		busy = false;
	}
	const point = (a: number) => `${(100 * Math.sin(a)).toFixed(2)} ${(-100 * Math.cos(a)).toFixed(2)}`;
	const slice = (i: number, n: number) => `M0 0L${point((2 * Math.PI * i) / n)}A100 100 0 0 1 ${point((2 * Math.PI * (i + 1)) / n)}Z`;
	const fill = (i: number, n: number) => color(n > 1 && n % 8 === 1 && i === n - 1 ? 9 : i % 8);
	const short = (s: string) => (s.length > 15 ? s.slice(0, 14) + '…' : s);
	const canSpin = $derived(!busy && items.length > 0 && hint !== null);
</script>

<dialog bind:this={dialog} aria-labelledby="wheel-title" onclose={() => { run++; busy = false; }}>
	<div class="row"><h2 class="grow" id="wheel-title">{title}</h2><IconButton icon="x" label={L().common.close} onclick={() => dialog.close()} /></div>
	<div class="wheel">
		<svg class="pointer" viewBox="0 0 36 42" aria-hidden="true"><path d="M3 3h30L18 39z" /></svg>
		<svg viewBox="-104 -104 208 208" role="img" aria-label={L().wheel.label(shown.length)}>
			<circle r="103" fill="#21143a" />
			<g style:transform="rotate({angle}deg)" style:transition="transform {ms}ms cubic-bezier(0.12, 0.75, 0.1, 1)">
				{#each shown as item, i (item.id)}
					{#if shown.length === 1}<circle r="100" fill={color(0)} />{:else}<path d={slice(i, shown.length)} fill={fill(i, shown.length)} stroke="#21143a" />{/if}
				{/each}
				{#each shown as item, i (item.id)}
					{const label = $derived(short(item.name))}
					<text transform="rotate({(360 * (i + 0.5)) / shown.length - 90})" x="94" text-anchor="end" dominant-baseline="central" fill="#fff" font-weight="800" font-size={Math.min(13, Math.max(4.5, 330 / shown.length), 122 / label.length)}>{label}</text>
				{/each}
			</g>
			<circle r="13" fill="var(--accent)" stroke="#21143a" stroke-width="4" />
		</svg>
	</div>
	<h3 aria-live="polite">{message || hint || L().wheel.allDrawn}</h3>
	<div class="row buttons">
		<button class="p" disabled={!canSpin} onclick={() => spin(false)}>{L().wheel.spin}</button>
		{#if many}<button disabled={!canSpin} onclick={() => spin(true)}>{L().wheel.drawAll}</button>{/if}
	</div>
</dialog>

<style>
	dialog { width: min(520px, calc(100vw - 24px)); text-align: center; }
	h2 { text-align: left; }
	h3 { min-height: 56px; display: grid; place-content: center; }
	.wheel { position: relative; width: min(100%, 58vh); margin: 14px auto; }
	.wheel svg { display: block; width: 100%; }
	.wheel .pointer { position: absolute; top: -6px; left: 50%; width: 36px; margin-left: -18px; z-index: 1; }
	.pointer path { fill: var(--ink); stroke: var(--panel); stroke-width: 3; stroke-linejoin: round; }
	.buttons { justify-content: center; }
</style>
