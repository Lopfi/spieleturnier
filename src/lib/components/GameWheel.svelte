<script lang="ts">
	import { inWheel, isDone, title } from '#lib/rules.ts';
	import { L } from '#lib/settings.svelte.ts';
	import { useTournament } from '#lib/tournament.svelte.ts';
	import WheelDialog from './WheelDialog.svelte';
	const t = useTournament();
	let wheel: WheelDialog;
	const items = $derived(inWheel(t.d).map((m) => ({ id: m.id, name: title(t, m) })));
	const waiting = $derived(t.d.matches.some((m) => m.drawn && !isDone(m)));
	export const open = () => wheel.open();
	function draw(item: { id: string; name: string }) {
		t.commit((d) => {
			const m = d.matches.find((x) => x.id === item.id);
			if (!m) return;
			m.drawn = true;
			const set = (x: typeof m) => x !== m && (isDone(x) || x.drawn || x.results.length > 0);
			d.matches = [...d.matches.filter(set), m, ...d.matches.filter((x) => x !== m && !set(x))];
		});
		return L().wheel.nextUp(item.name);
	}
</script>

<WheelDialog bind:this={wheel} title={L().wheel.nextGame} {items} hint={waiting ? null : L().wheel.spinHint} ondraw={draw} />
