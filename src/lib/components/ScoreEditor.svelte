<script lang="ts">
	import { pointsFor } from '#lib/rules.ts';
	import { L } from '#lib/settings.svelte.ts';
	import type { Score } from '#lib/types.ts';
	import Segment from './Segment.svelte';
	let { score = $bindable() }: { score: Score } = $props();
	let n = $state(6);
</script>

<Segment label={L().score.kind} options={[['range', L().score.range], ['places', L().score.places]]} value={score.type} onchange={(v) => (score.type = v)} />
{#if score.type === 'range'}
	<div class="grid2">
		<label class="f">{L().score.first}<input type="number" required bind:value={score.max} /></label>
		<label class="f">{L().score.last}<input type="number" required bind:value={score.min} /></label>
		<label class="f">{L().score.preview}<input type="number" min="1" max="24" bind:value={n} /></label>
	</div>
	<div class="preview">
		{#each { length: Math.min(24, Math.max(1, n || 1)) }, i}<span>{i + 1}. {pointsFor(score, i + 1, n || 1)}</span>{/each}
	</div>
{:else}
	<div class="preview">
		{#each score.pts, i}<label class="f place">{L().score.placeN(i + 1)}<input type="number" required bind:value={score.pts[i]} /></label>{/each}
	</div>
	<div class="row">
		<button type="button" disabled={score.pts.length >= 40} onclick={() => score.pts.push(0)}>{L().score.addPlace}</button>
		<button type="button" disabled={score.pts.length < 2} onclick={() => score.pts.pop()}>{L().score.removeLast}</button>
	</div>
	<p class="mute">{L().score.restZero}</p>
{/if}

<style>
	.preview { display: flex; flex-wrap: wrap; gap: 6px 8px; }
	.preview span { background: var(--soft); border-radius: 8px; padding: 4px 10px; font-weight: 700; }
	.place { width: 76px; }
</style>
