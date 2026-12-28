<script lang="ts" generics="T extends string | number | boolean">
	let { options, value, onchange, label }: { options: [T, string][]; value: T; onchange: (v: T) => void; label: string } = $props();
</script>

<div role="group" aria-label={label}>
	{#each options as [v, text] (v)}
		<button type="button" aria-pressed={v === value} onclick={() => v !== value && onchange(v)}>{text}</button>
	{/each}
</div>

<style>
	div { display: inline-flex; flex-wrap: wrap; gap: 4px; background: var(--soft); border-radius: 12px; padding: 4px; justify-self: start; }
	button { border: 0; border-radius: 9px; }
	[aria-pressed='true'] { background: var(--pri); color: var(--onpri); }
</style>
