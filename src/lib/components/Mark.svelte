<script lang="ts" module>
	/** One shape per colour, so teams can be told apart without colour vision. Same order as COLORS. */
	export const SHAPES = [
		'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z', // circle
		'M3 3h18v18H3z', // square
		'M12 2 23 21H1z', // triangle
		'M12 1l11 11-11 11L1 12z', // diamond
		'M12 1l3.2 7 7.8.6-6 5.1 1.9 7.6L12 17.3 5.1 21.3 7 13.7 1 8.6 8.8 8z', // star
		'M7 2h10l6 10-6 10H7L1 12z', // hexagon
		'M8 1h8v7h7v8h-7v7H8v-7H1V8h7z', // cross
		'M12 22 2.5 12.5A5.5 5.5 0 0 1 12 5a5.5 5.5 0 0 1 9.5 7.5z', // heart
		'M12 1l11 8-4.2 13H5.2L1 9z', // pentagon
		'M1 3h22L12 22z', // triangle pointing down
		'M1 16a11 11 0 0 1 22 0v3H1z', // half circle
		'M12 1a11 11 0 1 0 0 22 11 11 0 0 0 0-22zm0 6a5 5 0 1 1 0 10 5 5 0 0 1 0-10z' // ring
	];
</script>

<script lang="ts">
	import { color } from '#lib/rules.ts';
	import { prefs } from '#lib/settings.svelte.ts';
	/** i is the colour index. light: white shape for coloured backgrounds. Shapes can be turned off in the settings. */
	let { i, light = false, size = 18 }: { i: number; light?: boolean; size?: number } = $props();
	const n = $derived(((i % 12) + 12) % 12);
</script>

<svg class="mark" viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
	<path d={prefs.shapes ? SHAPES[n] : SHAPES[0]} fill={light ? '#fff' : color(n)} fill-rule="evenodd" />
</svg>

<style>
	.mark { flex: none; display: inline-block; vertical-align: -3px; }
</style>
