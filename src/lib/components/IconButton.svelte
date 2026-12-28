<script lang="ts">
	import type { HTMLButtonAttributes } from 'svelte/elements';
	import Icon, { type IconName } from './Icon.svelte';
	let { icon, label, ...rest }: { icon: IconName; label: string } & HTMLButtonAttributes = $props();
</script>

<button type="button" aria-label={label} title={label} {...rest}><Icon name={icon} /></button>

<style>
	button { width: 44px; padding: 0; border-color: transparent; flex: none; }
	button[aria-pressed='true'] { background: var(--pri); color: var(--onpri); }
</style>
