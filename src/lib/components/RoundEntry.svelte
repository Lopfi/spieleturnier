<script lang="ts">
	import { untrack } from 'svelte';
	import { drawSides, entrants, fmt, gameOf, isDone, parts, playerMark, playerName, playerPicture, pointsFor, side } from '#lib/rules.ts';
	import { L, prefs } from '#lib/settings.svelte.ts';
	import { useTournament } from '#lib/tournament.svelte.ts';
	import type { Match, Part, Result, Round } from '#lib/types.ts';
	import Avatar from './Avatar.svelte';
	import IconButton from './IconButton.svelte';
	import Mark from './Mark.svelte';

	let { m, round, onsaved }: { m: Match; round: number; onsaved: () => void } = $props();
	const t = useTournament();
	const both: Part[] = ['a', 'b'];

	type Placed = { k: string; tie: boolean };
	/** Draft of the input; it is only saved with the button. */
	const placed = $state<Record<Part, Placed[]>>({ a: [], b: [] });
	const values = $state<Record<Part, Record<string, string>>>({ a: {}, b: {} });
	untrack(() => {
		for (const part of both) {
			const old = [...(m.results[round]?.[part] ?? [])].sort((x, y) => x.v - y.v);
			placed[part] = old.map((r, i) => ({ k: r.k, tie: i > 0 && old[i - 1].v === r.v }));
			values[part] = Object.fromEntries(old.map((r) => [r.k, String(r.v).replace('.', ',')]));
		}
	});

	const parse = (s: string | undefined) => { const v = (s ?? '').trim().replace(',', '.'); return v && Number.isFinite(Number(v)) ? Number(v) : null; };
	const view = $derived(parts(m).map((part) => {
		const list = entrants(t, m, part, round);
		const game = gameOf(t, m, part);
		let place = 0;
		const done = placed[part].filter((x) => list.some((e) => e.k === x.k)).map((x, i) => {
			place = x.tie && i ? place : i + 1;
			return { ...list.find((e) => e.k === x.k)!, tie: x.tie && i > 0, place };
		});
		const rest = list.filter((e) => !done.some((x) => x.k === e.k));
		const full = game.entry === 'rank' ? !rest.length : list.every((e) => parse(values[part][e.k]) !== null);
		return { part, list, game, done, rest, full };
	}));
	const ready = $derived(view.every((v) => v.full) && view.some((v) => v.list.length));

	const sync = (part: Part) => (placed[part] = view.find((v) => v.part === part)!.done.map((x) => ({ k: x.k, tie: x.tie })));
	function move(part: Part, i: number, by: number) {
		const l = sync(part);
		[l[i].k, l[i + by].k] = [l[i + by].k, l[i].k];
		placed[part] = l;
	}
	function save() {
		const res: Round = { a: [], b: [] };
		for (const v of view) {
			const row = (e: { k: string; t: string | null; p: string[] }, n: number): Result => ({ k: e.k, t: e.t, p: [...e.p], v: n });
			res[v.part] = v.game.entry === 'rank' ? v.done.map((e) => row(e, e.place)) : v.list.map((e) => row(e, parse(values[v.part][e.k])!));
		}
		const snap = m.snap ?? { a: gameOf(t, m, 'a'), b: m.b ? gameOf(t, m, 'b') : null };
		const id = m.id;
		t.commit((d) => {
			const x = d.matches.find((o) => o.id === id);
			if (!x) return;
			if (m.mode === 'split' && !round && !x.results.length) x.pick = Object.fromEntries(d.roster.map((r) => [r.p, side(t, x, r.p, 0)]));
			x.snap = snap;
			x.results[round] = res;
			// Played games move to the front of the schedule
			const before = (o: Match) => o !== x && o.results.length > 0;
			if (x.results.length === 1 && !round) d.matches = [...d.matches.filter(before), x, ...d.matches.filter((o) => o !== x && !before(o))];
		}, m.rounds > 1 ? L().play.roundSaved(round + 1) : L().play.resultSaved);
		onsaved();
	}

	/* Aufteilung auf zwei parallele Spiele */
	const fixed = $derived(m.results.length > 0);
	const count = (part: Part) => t.d.roster.filter((r) => side(t, m, r.p, round) === part).length;
	const over = $derived(m.mode === 'split' ? both.filter((p) => count(p) > (gameOf(t, m, p).maxPlayers ?? Infinity)) : []);
	const place = (p: string, to: Part) => t.commit(() => {
		const all = Object.fromEntries(t.d.roster.map((r) => [r.p, side(t, m, r.p, 0)]));
		m.pick = { ...all, [p]: to };
	});
</script>

{#if m.mode === 'split'}
	<section class="panel">
		<div class="head"><h2>{round && m.swap ? L().play.swapNow : L().play.whoPlaysWhat}</h2>{#if !fixed}<button onclick={() => t.commit(() => (m.pick = drawSides(t, m)))}>{L().play.redraw}</button>{/if}</div>
		{#each over as p (p)}<p class="warn">{L().play.overLimit(gameOf(t, m, p).name, gameOf(t, m, p).maxPlayers ?? 0, count(p))}</p>{/each}
		{#if fixed}
			<div class="two">
				{#each both as p (p)}
					<div><h3>{gameOf(t, m, p).name}</h3><p>{entrants(t, m, p, round).map((e) => `${e.label}${e.sub ? ` (${e.sub})` : ''}`).join(', ') || L().play.nobodyShort}</p></div>
				{/each}
			</div>
		{:else}
			<div class="sides">
				{#each t.d.roster as r (r.p)}
					<div>
						{#if prefs.pictures}<Avatar picture={playerPicture(t, r.p)} name={playerName(t, r.p)} size={28} />{/if}<Mark i={playerMark(t, r.p)} /><b class="grow">{playerName(t, r.p)}</b>
						<select aria-label={L().play.gameFor(playerName(t, r.p))} value={side(t, m, r.p, 0)} onchange={(e) => place(r.p, e.currentTarget.value as Part)}>
							{#each both as p (p)}<option value={p}>{gameOf(t, m, p).name}</option>{/each}
						</select>
					</div>
				{/each}
			</div>
			{#if m.rounds > 1 && m.swap}<p class="mute">{L().play.swapHint}</p>{/if}
		{/if}
	</section>
{/if}

<div class="two">
	{#each view as v (v.part)}
		<section class="panel">
			<h2>{m.mode === 'split' ? v.game.name : v.game.entry === 'rank' ? L().play.placing : L().play.result}</h2>
			{#if !v.list.length}
				<p class="mute">{L().play.nobody}</p>
			{:else if v.game.entry === 'rank'}
				{#if v.rest.length}
					<p class="mute">{L().play.tapInOrder(v.done.length + 1)}</p>
					<div class="tap">
						{#each v.rest as e (e.k)}
							<button style:--c={e.color} onclick={() => (placed[v.part] = [...sync(v.part), { k: e.k, tie: false }])}>{#if prefs.pictures && e.picture}<Avatar picture={e.picture} name={e.label} size={30} />{:else}<Mark i={e.mark} light size={22} />{/if}<span>{e.label}{#if e.sub}<br /><small>{e.sub}</small>{/if}</span></button>
						{/each}
					</div>
					{#if v.rest.length > 1 && v.done.length}
						<button onclick={() => (placed[v.part] = [...sync(v.part), ...v.rest.map((e, i) => ({ k: e.k, tie: i > 0 }))])}>{L().play.restTied}</button>
					{/if}
				{/if}
				<ol class="list ranking">
					{#each v.done as e, i (e.k)}
						<li>
							<span class="num">{e.place}.</span>{#if prefs.pictures && e.picture}<Avatar picture={e.picture} name={e.label} size={30} />{/if}<Mark i={e.mark} />
							<span class="grow"><b>{e.label}</b>{#if !m.tiebreak && (m.rounds === 1 || v.game.perRound)}<br /><span class="mute">{m.rounds > 1 ? L().play.pointsThisRound(fmt(pointsFor(v.game.score, e.place, v.list.length))) : L().common.points(fmt(pointsFor(v.game.score, e.place, v.list.length)))}</span>{:else if e.sub}<br /><span class="mute">{e.sub}</span>{/if}</span>
							<span class="tools">
								<IconButton icon="equal" label={L().play.tieAbove} aria-pressed={e.tie} disabled={!i} onclick={() => { const l = sync(v.part); l[i].tie = !l[i].tie; placed[v.part] = l; }} />
								<IconButton icon="up" label={L().common.moveUp(e.label)} disabled={!i} onclick={() => move(v.part, i, -1)} />
								<IconButton icon="down" label={L().common.moveDown(e.label)} disabled={i === v.done.length - 1} onclick={() => move(v.part, i, 1)} />
								<IconButton icon="x" label={L().common.remove(e.label)} onclick={() => (placed[v.part] = sync(v.part).filter((x) => x.k !== e.k))} />
							</span>
						</li>
					{/each}
				</ol>
			{:else}
				<p class="mute">{L().play.enterNumbers(v.game.entry === 'high')}</p>
				{#each v.list as e (e.k)}
					<label class="value">{#if prefs.pictures && e.picture}<Avatar picture={e.picture} name={e.label} size={30} />{/if}<Mark i={e.mark} /><span class="grow"><b>{e.label}</b>{#if e.sub}<br /><span class="mute">{e.sub}</span>{/if}</span><input type="text" inputmode="decimal" autocomplete="off" bind:value={values[v.part][e.k]} aria-invalid={!!values[v.part][e.k] && parse(values[v.part][e.k]) === null} /></label>
				{/each}
			{/if}
		</section>
	{/each}
</div>
<div class="row"><button class="p" disabled={!ready} onclick={save}>{m.rounds > 1 ? L().play.saveRound(round + 1) : L().play.saveResult}</button>{#if !ready}<span>{L().play.fillFirst}</span>{:else if isDone(m)}<span>{L().play.replaces}</span>{/if}</div>

<style>
	section { display: grid; gap: 12px; align-content: start; justify-items: start; }
	section > :global(*) { max-width: 100%; }
	.head, .two, .sides, .ranking, .value { width: 100%; }
	.head { margin: 0; }
	.sides { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 320px), 1fr)); gap: 8px 24px; }
	.sides > div { display: flex; gap: 8px; align-items: center; }
	.sides select { flex: 0 0 48%; }
	.tap { display: flex; flex-wrap: wrap; gap: 8px; }
	.tap button { background: var(--c); border-color: var(--c); color: #fff; min-height: 52px; text-align: left; display: flex; gap: 10px; align-items: center; }
	.tap button:hover { filter: brightness(1.12); }
	.ranking li { background: var(--soft); border: 0; border-radius: 12px; margin-bottom: 8px; padding: 6px 6px 6px 14px; flex-wrap: wrap; gap: 4px 10px; }
	.ranking .grow { flex-basis: 110px; }
	.tools { display: flex; }
	.value { display: flex; gap: 10px; align-items: center; }
	.value input { width: 120px; text-align: right; font-weight: 800; }
	[aria-invalid='true'] { border-color: #d92b34; border-width: 3px; }
</style>
