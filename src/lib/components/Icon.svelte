<script lang="ts" module>
	const PATHS = {
		up: 'M12 19V5M6 11l6-6 6 6', down: 'M12 5v14M6 13l6 6 6-6', x: 'M5 5l14 14M19 5 5 19', edit: 'M4 20l1-5L16 4l4 4L9 19z',
		equal: 'M5 9h14M5 15h14', plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', undo: 'M8 5 3 10l5 5M3 10h11a6 6 0 0 1 0 12h-3'
	};
	export type IconName = keyof typeof PATHS;
</script>

<script lang="ts">
	let { name }: { name: IconName } = $props();
</script>

<svg viewBox="0 0 24 24" aria-hidden="true"><path d={PATHS[name]} /></svg>

<style>
	svg { width: 20px; height: 20px; fill: none; stroke: currentColor; stroke-width: 2.6; stroke-linecap: round; stroke-linejoin: round; display: block; }
</style>
