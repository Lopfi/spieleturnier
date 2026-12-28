<script lang="ts">
	import IconButton from './IconButton.svelte';
	let { value, label, onchange, min = 1, max = 20 }: { value: number; label: string; onchange: (v: number) => void; min?: number; max?: number } = $props();
</script>

<span>
	<IconButton icon="minus" label="{label} verringern" disabled={value <= min} onclick={() => onchange(value - 1)} />
	<output>{value}</output>
	<IconButton icon="plus" label="{label} erhöhen" disabled={value >= max} onclick={() => onchange(value + 1)} />
</span>

<style>
	span { display: inline-flex; align-items: center; gap: 2px; font-weight: 800; }
	output { min-width: 24px; text-align: center; }
</style>
