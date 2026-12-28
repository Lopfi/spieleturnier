<script lang="ts">
	import AddMatch from '#lib/components/AddMatch.svelte';
	import GameWheel from '#lib/components/GameWheel.svelte';
	import Mark from '#lib/components/Mark.svelte';
	import Pawn from '#lib/components/Pawn.svelte';
	import { currentMatch, fmt, gameOf, inWheel, isDone, matchBoard, matchPoints, MODES, parts, playerName, roundsText, standings, team, tiedAtTop, title } from '#lib/rules.ts';
	import { useTournament } from '#lib/tournament.svelte.ts';
	import type { Match } from '#lib/types.ts';

	const t = useTournament();
	let wheel: GameWheel;
	const base = $derived(`/turnier/${t.id}`);
	const who = $derived(t.d.teams.length ? 'teams' : 'players');
	const table = $derived(standings(t, who));
	const singles = $derived(t.d.teams.length ? standings(t, 'players') : []);
	const played = $derived(t.d.matches.filter(isDone));
	const points = $derived(played.filter((m) => !m.tiebreak).map((m) => ({ m, p: matchPoints(t, m)[who] })));
	const tied = $derived(tiedAtTop(t));
	let adding = $state(false);
	const finished = $derived(t.d.matches.length > 0 && played.length === t.d.matches.length);
	const current = $derived(currentMatch(t.d));
	const top = $derived(Math.max(1, ...table.map((s) => s.points)));
	const topSingle = $derived(Math.max(1, ...singles.map((s) => s.points)));
	const headline = $derived.by(() => {
		if (!played.length) return 'Alle starten bei null';
		const first = table.filter((s) => s.rank === 1);
		const names = first.map((s) => s.name).join(' und ');
		if (finished) return `${first.length > 1 ? 'Geteilter Turniersieg' : 'Turniersieg'}: ${names}`;
		return first.length > 1 ? 'Gleichstand an der Spitze' : `Vorne: ${names} mit ${fmt(first[0].points)} Punkten`;
	});
	const winner = (m: Match) =>
		parts(m).map((p) => matchBoard(t, m, p).filter((r) => r.rank === 1).map((r) => (m.mode !== 'solo' && r.t === r.k ? (team(t, r.t)?.name ?? 'Gelöschtes Team') : playerName(t, r.k))).join(', ')).join(' / ');
	const status = (m: Match) => {
		if (isDone(m)) return `Sieg: ${winner(m)}`;
		if (m.results.length) return `${m.results.length} von ${m.rounds} Runden gespielt`;
		if (t.d.order === 'wheel' && !m.drawn) return 'Noch im Glücksrad';
		return m === current ? 'Jetzt dran' : MODES[m.mode];
	};
</script>

{#if !t.d.roster.length}
	<div class="w empty"><h1>Wer spielt mit?</h1><p>Wähl im Setup Spieler, Teams und Spiele aus. Der Punktestand erscheint dann hier.</p><a class="btn p" href="{base}/setup">Turnier einrichten</a></div>
{:else}
	<section class="w hero">
		<h1>{headline}</h1>
		<p>{t.d.matches.length ? `${played.length} von ${t.d.matches.length} Spielen gespielt` : 'Noch keine Spiele ausgewählt'}</p>
		<div class="cols" role="group" aria-label="Punktestand">
			{#each table as s (s.id)}
				<div class="col" style:--c={s.color}>
					<Pawn color={s.color} />
					<div class="block" style:height="{26 + (44 * Math.max(0, s.points)) / top}%"><span class="num">{fmt(s.points)}</span><b><Mark i={s.mark} light /> {s.name}</b><small>Platz {s.rank}</small></div>
				</div>
			{/each}
		</div>
	</section>
	<section class="now">
		<div class="w">
			{#if current}
				<div class="grow"><p>{current.results.length ? `Runde ${current.results.length + 1} ist dran` : 'Jetzt dran'}</p><h2>{title(t, current)}</h2><p>{MODES[current.mode]}{current.rounds > 1 ? `, ${roundsText(current.rounds)}` : ''}</p></div>
				<a class="btn" href="{base}/spielen">Ergebnis eintragen</a>
			{:else if inWheel(t.d).length}
				<div class="grow"><h2>Welches Spiel kommt als Nächstes?</h2><p>Noch im Rad: {inWheel(t.d).length}</p></div>
				<button onclick={() => wheel.open()}>Glücksrad drehen</button>
			{:else if finished}
				<div class="grow"><h2>Alle Spiele sind gespielt</h2>{#if tied.length}<p>Gleichstand zwischen {tied.map((s) => s.name).join(' und ')}. Ein Stechen kann entscheiden.</p>{/if}</div>
				{#if tied.length}<a class="btn" href="#stechen">Stechen ansetzen</a>{/if}
				<a class="btn" href="{base}/spielen">Ergebnisse ansehen</a>
			{:else}
				<div class="grow"><h2>Es fehlen noch Spiele</h2></div>
				<a class="btn" href="{base}/setup">Spiele auswählen</a>
			{/if}
		</div>
	</section>
	<div class="w stack below">
		{#if tied.length}
			<section class="panel tiebreak" id="stechen">
				<h2>Stechen um Platz 1</h2>
				<p>{tied.map((s) => s.name).join(', ')} {tied.length === 2 ? 'haben beide' : 'haben alle'} {fmt(tied[0].points)} Punkte. Im Stechen spielen nur sie. Es bringt keine Punkte, aber wer darin besser abschneidet, steht vorne.</p>
				<AddMatch tiebreak={tied.map((s) => s.id)} />
			</section>
		{/if}
		<div class="two">
			{#if t.d.matches.length}
				<section class="panel">
					<div class="head"><h2>Spielplan</h2><button aria-expanded={adding} onclick={() => (adding = !adding)}>{adding ? 'Fertig' : 'Spiel hinzufügen'}</button></div>
					{#if adding}<div class="adding"><AddMatch /></div>{/if}
					<ol class="list">
						{#each t.d.matches as m, i (m.id)}
							<li>
								<span class="num">{t.d.order === 'wheel' && !m.drawn && !m.results.length ? '?' : i + 1}</span>
								<span class="grow"><b>{title(t, m)}</b><br /><span class="mute">{status(m)}</span></span>
								{#if m.results.length}<a href="{base}/spielen?spiel={m.id}" aria-label="Ergebnis von {title(t, m)}">Ergebnis</a>{/if}
							</li>
						{/each}
					</ol>
				</section>
			{/if}
			{#if singles.length}
				<section class="panel">
					<h2>Einzelwertung</h2>
					<ol class="list">
						{#each singles as s (s.id)}
							<li><span class="num">{s.rank}</span><span class="grow"><b><Mark i={s.mark} /> {s.name}</b><span class="meter" style:background={s.color} style:width="{(100 * Math.max(0, s.points)) / topSingle}%"></span></span><span class="num">{fmt(s.points)}</span></li>
						{/each}
					</ol>
				</section>
			{/if}
		</div>
		{#if points.length}
			<section class="panel">
				<h2>Punkte pro Spiel</h2>
				<div class="scroll">
					<table>
						<thead><tr><th>{who === 'teams' ? 'Team' : 'Spieler'}</th>{#each points as { m } (m.id)}<th>{title(t, m)}</th>{/each}<th>Gesamt</th></tr></thead>
						<tbody>
							{#each table as s (s.id)}
								<tr>
									<th><Mark i={s.mark} /> {s.name}</th>
									{#each points as { m, p } (m.id)}<td class={{ win: p[s.id] !== undefined && p[s.id] === Math.max(...Object.values(p)) }}>{p[s.id] === undefined ? '–' : fmt(p[s.id])}</td>{/each}
									<td><b>{fmt(s.points)}</b></td>
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
			</section>
		{/if}
	</div>
{/if}
<GameWheel bind:this={wheel} />

<style>
	.hero { padding-top: clamp(12px, 3vw, 28px); }
	.hero p { font-size: 18px; margin-top: 8px; }
	.cols { display: flex; align-items: flex-end; gap: clamp(4px, 1vw, 12px); height: clamp(330px, 52vh, 540px); margin-top: 12px; overflow: auto hidden; }
	.col { flex: 1 0 74px; height: 100%; display: flex; flex-direction: column; justify-content: flex-end; text-align: center; }
	.col :global(svg) { width: min(76px, 72%); margin: 0 auto -5px; flex: none; }
	.block { background: linear-gradient(90deg, #fff3 0 8px, transparent 8px), var(--c); color: #fff; border-radius: 12px 12px 0 0; padding: 14px 8px 10px 14px; display: flex; flex-direction: column; min-height: 112px; flex: none; transition: height 0.6s ease-out; }
	.block .num { font-size: clamp(28px, 4.4vw, 52px); }
	.block b { line-height: 1.2; overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2; line-clamp: 2; -webkit-box-orient: vertical; }
	.block small { margin-top: auto; font-size: 14px; font-weight: 700; }
	.now { background: var(--pri); color: var(--onpri); }
	.now .w { padding-block: 26px; display: flex; flex-wrap: wrap; gap: 16px 28px; align-items: center; }
	.now .grow { flex-basis: 260px; }
	.now .btn, .now button { background: var(--bg); color: var(--ink); border-color: var(--bg); min-height: 52px; }
	.below { padding-top: 32px; }
	.below h2 { margin-bottom: 14px; }
	.below .head h2 { margin-bottom: 0; }
	.adding { background: var(--soft); border-radius: 14px; padding: 16px; margin-bottom: 14px; }
	.adding :global([role='group']) { background: var(--panel); }
	.tiebreak { display: grid; gap: 14px; border: 3px solid var(--pri); }
	.tiebreak h2 { margin: 0; }
	.meter { display: block; height: 10px; border-radius: 5px; margin-top: 4px; min-width: 4px; }
	thead th { min-width: 76px; max-width: 130px; }
	th:first-child { min-width: 120px; }
</style>
