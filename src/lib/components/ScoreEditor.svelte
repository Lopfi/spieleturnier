<script lang="ts">
	import { pointsFor } from '#lib/rules.ts';
	import type { Score } from '#lib/types.ts';
	import Segment from './Segment.svelte';
	let { score = $bindable() }: { score: Score } = $props();
	let n = $state(6);
</script>

<Segment label="Art der Punkteverteilung" options={[['range', 'Höchste und niedrigste'], ['places', 'Einzeln pro Platz']]} value={score.type} onchange={(v) => (score.type = v)} />
{#if score.type === 'range'}
	<div class="grid2">
		<label class="f">Punkte für Platz 1<input type="number" required bind:value={score.max} /></label>
		<label class="f">Punkte für den letzten Platz<input type="number" required bind:value={score.min} /></label>
		<label class="f">Vorschau mit Teilnehmern<input type="number" min="1" max="24" bind:value={n} /></label>
	</div>
	<div class="preview">
		{#each { length: Math.min(24, Math.max(1, n || 1)) }, i}<span>{i + 1}. {pointsFor(score, i + 1, n || 1)}</span>{/each}
	</div>
{:else}
	<div class="preview">
		{#each score.pts, i}<label class="f place">Platz {i + 1}<input type="number" required bind:value={score.pts[i]} /></label>{/each}
	</div>
	<div class="row">
		<button type="button" disabled={score.pts.length >= 40} onclick={() => score.pts.push(0)}>Platz hinzufügen</button>
		<button type="button" disabled={score.pts.length < 2} onclick={() => score.pts.pop()}>Letzten entfernen</button>
	</div>
	<p class="mute">Alle Plätze danach bekommen 0 Punkte.</p>
{/if}

<style>
	.preview { display: flex; flex-wrap: wrap; gap: 6px 8px; }
	.preview span { background: var(--soft); border-radius: 8px; padding: 4px 10px; font-weight: 700; }
	.place { width: 76px; }
</style>
