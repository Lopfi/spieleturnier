<script lang="ts" module>
	/** Eine Form pro Farbe, damit Teams auch ohne Farbsehen unterscheidbar sind. Reihenfolge wie COLORS. */
	export const SHAPES: [string, string][] = [
		['Kreis', 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z'],
		['Quadrat', 'M3 3h18v18H3z'],
		['Dreieck', 'M12 2 23 21H1z'],
		['Raute', 'M12 1l11 11-11 11L1 12z'],
		['Stern', 'M12 1l3.2 7 7.8.6-6 5.1 1.9 7.6L12 17.3 5.1 21.3 7 13.7 1 8.6 8.8 8z'],
		['Sechseck', 'M7 2h10l6 10-6 10H7L1 12z'],
		['Kreuz', 'M8 1h8v7h7v8h-7v7H8v-7H1V8h7z'],
		['Herz', 'M12 22 2.5 12.5A5.5 5.5 0 0 1 12 5a5.5 5.5 0 0 1 9.5 7.5z'],
		['Fünfeck', 'M12 1l11 8-4.2 13H5.2L1 9z'],
		['Dreieck unten', 'M1 3h22L12 22z'],
		['Halbkreis', 'M1 16a11 11 0 0 1 22 0v3H1z'],
		['Ring', 'M12 1a11 11 0 1 0 0 22 11 11 0 0 0 0-22zm0 6a5 5 0 1 1 0 10 5 5 0 0 1 0-10z']
	];
	export const shapeName = (i: number) => SHAPES[((i % 12) + 12) % 12][0];
</script>

<script lang="ts">
	import { color } from '#lib/rules.ts';
	/** i ist der Farbindex. light: weiße Form für farbige Flächen. */
	let { i, light = false, size = 18 }: { i: number; light?: boolean; size?: number } = $props();
	const n = $derived(((i % 12) + 12) % 12);
</script>

<svg class="mark" viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
	<path d={SHAPES[n][1]} fill={light ? '#fff' : color(n)} fill-rule="evenodd" />
</svg>

<style>
	.mark { flex: none; display: inline-block; vertical-align: -3px; }
</style>
