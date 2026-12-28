<script lang="ts">
	import { L } from '#lib/settings.svelte.ts';
	import IconButton from './IconButton.svelte';
	let { value, label, onchange, min = 1, max = 20 }: { value: number; label: string; onchange: (v: number) => void; min?: number; max?: number } = $props();
</script>

<span>
	<IconButton icon="minus" label={L().common.decrease(label)} disabled={value <= min} onclick={() => onchange(value - 1)} />
	<output>{value}</output>
	<IconButton icon="plus" label={L().common.increase(label)} disabled={value >= max} onclick={() => onchange(value + 1)} />
</span>

<style>
	span { display: inline-flex; align-items: center; gap: 2px; font-weight: 800; }
	output { min-width: 24px; text-align: center; }
</style>
