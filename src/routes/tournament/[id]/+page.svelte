<script lang="ts">
	import AddMatch from '#lib/components/AddMatch.svelte';
	import Avatar from '#lib/components/Avatar.svelte';
	import GameWheel from '#lib/components/GameWheel.svelte';
	import Mark from '#lib/components/Mark.svelte';
	import Pawn from '#lib/components/Pawn.svelte';
	import { currentMatch, fmt, inWheel, isDone, matchBoard, matchPoints, parts, playerName, roundsText, standings, team, tiedAtTop, title } from '#lib/rules.ts';
	import { L, prefs } from '#lib/settings.svelte.ts';
	import { useTournament } from '#lib/tournament.svelte.ts';
	import type { Match } from '#lib/types.ts';

	const t = useTournament();
	let wheel: GameWheel;
	const base = $derived(`/tournament/${t.id}`);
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
	const names = (list: { name: string }[]) => list.map((s) => s.name).join(L().common.and);
	const headline = $derived.by(() => {
		const m = L().dashboard;
		if (!played.length) return m.start;
		const first = table.filter((s) => s.rank === 1);
		if (finished) return first.length > 1 ? m.sharedWin(names(first)) : m.win(names(first));
		return first.length > 1 ? m.tiedTop : m.leading(names(first), fmt(first[0].points));
	});
	const winner = (m: Match) =>
		parts(m).map((p) => matchBoard(t, m, p).filter((r) => r.rank === 1).map((r) => (m.mode !== 'solo' && r.t === r.k ? (team(t, r.t)?.name ?? L().dashboard.deletedTeam) : playerName(t, r.k))).join(', ')).join(' / ');
	const status = (m: Match) => {
		if (isDone(m)) return L().dashboard.wonBy(winner(m));
		if (m.results.length) return L().rounds.played(m.results.length, m.rounds);
		if (t.d.order === 'wheel' && !m.drawn) return L().dashboard.inWheel;
		return m === current ? L().dashboard.now : L().modes[m.mode];
	};
</script>

{#if !t.d.roster.length}
	<div class="w empty"><h1>{L().dashboard.emptyTitle}</h1><p>{L().dashboard.emptyText}</p><a class="btn p" href="{base}/setup">{L().dashboard.setUp}</a></div>
{:else}
	<section class="w hero">
		<h1>{headline}</h1>
		<p>{t.d.matches.length ? L().dashboard.progress(played.length, t.d.matches.length) : L().dashboard.noGames}</p>
		<div class="cols" role="group" aria-label={L().dashboard.standings}>
			{#each table as s (s.id)}
				<div class="col" style:--c={s.color}>
					{#if prefs.pictures && s.picture}<span class="face"><Avatar picture={s.picture} name={s.name} color={s.color} size="min(72px, 15vw)" /></span>{:else}<Pawn color={s.color} />{/if}
					<div class="block" style:height="{26 + (44 * Math.max(0, s.points)) / top}%"><span class="score"><span class="num">{fmt(s.points)}</span><Mark i={s.mark} light size={20} /></span><b>{s.name}</b><small>{L().dashboard.place(s.rank)}</small></div>
				</div>
			{/each}
		</div>
	</section>
	<section class="now">
		<div class="w">
			{#if current}
				<div class="grow"><p>{current.results.length ? L().dashboard.roundUp(current.results.length + 1) : L().dashboard.now}</p><h2>{title(t, current)}</h2><p>{L().modes[current.mode]}{current.rounds > 1 ? `, ${roundsText(current.rounds)}` : ''}</p></div>
				<a class="btn" href="{base}/play">{L().dashboard.enterResult}</a>
			{:else if inWheel(t.d).length}
				<div class="grow"><h2>{L().dashboard.whichNext}</h2><p>{L().dashboard.leftInWheel(inWheel(t.d).length)}</p></div>
				<button onclick={() => wheel.open()}>{L().dashboard.spinWheel}</button>
			{:else if finished}
				<div class="grow"><h2>{L().dashboard.allPlayed}</h2>{#if tied.length}<p>{L().tiebreak.tiedBetween(names(tied))}</p>{/if}</div>
				{#if tied.length}<a class="btn" href="#tiebreak">{L().tiebreak.start}</a>{/if}
				<a class="btn" href="{base}/play">{L().dashboard.viewResults}</a>
			{:else}
				<div class="grow"><h2>{L().dashboard.gamesMissing}</h2></div>
				<a class="btn" href="{base}/setup">{L().dashboard.chooseGames}</a>
			{/if}
		</div>
	</section>
	<div class="w stack below">
		{#if tied.length}
			<section class="panel tiebreak" id="tiebreak">
				<h2>{L().tiebreak.title}</h2>
				<p>{L().tiebreak.explain(tied.map((s) => s.name).join(', '), tied.length, fmt(tied[0].points))}</p>
				<AddMatch tiebreak={tied.map((s) => s.id)} />
			</section>
		{/if}
		<div class="two">
			{#if t.d.matches.length}
				<section class="panel">
					<div class="head"><h2>{L().dashboard.schedule}</h2><button aria-expanded={adding} onclick={() => (adding = !adding)}>{adding ? L().common.done : L().dashboard.addGame}</button></div>
					{#if adding}<div class="adding"><AddMatch /></div>{/if}
					<ol class="list">
						{#each t.d.matches as m, i (m.id)}
							<li>
								<span class="num">{t.d.order === 'wheel' && !m.drawn && !m.results.length ? '?' : i + 1}</span>
								<span class="grow"><b>{title(t, m)}</b><br /><span class="mute">{status(m)}</span></span>
								{#if m.results.length}<a href="{base}/play?game={m.id}" aria-label={L().dashboard.resultOf(title(t, m))}>{L().dashboard.result}</a>{/if}
							</li>
						{/each}
					</ol>
				</section>
			{/if}
			{#if singles.length}
				<section class="panel">
					<h2>{L().dashboard.singles}</h2>
					<ol class="list">
						{#each singles as s (s.id)}
							<li>
								<span class="num">{s.rank}</span>
								{#if prefs.pictures}<Avatar picture={s.picture} name={s.name} color={s.color} size={34} />{/if}
								<span class="grow"><b><Mark i={s.mark} /> {s.name}</b><span class="meter" style:background={s.color} style:width="{(100 * Math.max(0, s.points)) / topSingle}%"></span></span>
								<span class="num">{fmt(s.points)}</span>
							</li>
						{/each}
					</ol>
				</section>
			{/if}
		</div>
		{#if points.length}
			<section class="panel">
				<h2>{L().dashboard.pointsPerGame}</h2>
				<div class="scroll">
					<table>
						<thead><tr><th>{who === 'teams' ? L().dashboard.team : L().dashboard.player}</th>{#each points as { m } (m.id)}<th>{title(t, m)}</th>{/each}<th>{L().dashboard.total}</th></tr></thead>
						<tbody>
							{#each table as s (s.id)}
								<tr>
									<th><span class="who">{#if prefs.pictures && s.picture}<Avatar picture={s.picture} name={s.name} size={26} />{/if}<Mark i={s.mark} /> {s.name}</span></th>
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
	.cols { display: flex; align-items: flex-end; gap: clamp(6px, 1.2vw, 14px); height: clamp(330px, 52vh, 540px); margin-top: 12px; overflow: auto hidden; }
	.col { flex: 1 0 74px; height: 100%; display: flex; flex-direction: column; justify-content: flex-end; text-align: center; }
	.col :global(svg) { width: min(76px, 72%); margin: 0 auto -5px; flex: none; }
	.face { display: block; margin: 0 auto 8px; padding: clamp(2px, 0.6vw, 4px); border-radius: 50%; background: var(--c); flex: none; }
	.face :global(.av) { display: grid; }
	.block { background: linear-gradient(90deg, #fff3 0 8px, transparent 8px), var(--c); color: #fff; border-radius: 12px 12px 0 0; padding: 14px 6px 10px 12px; gap: 4px; display: flex; flex-direction: column; min-height: 112px; flex: none; transition: height 0.6s ease-out; }
	.block .score { display: flex; gap: 8px; align-items: center; justify-content: center; flex-wrap: wrap; }
	.block .num { font-size: clamp(28px, 4.4vw, 52px); }
	.block b { line-height: 1.2; overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2; line-clamp: 2; -webkit-box-orient: vertical; }
	.block :global(svg) { width: auto; margin: 0; display: inline; }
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
	.who { display: inline-flex; gap: 6px; align-items: center; }
	thead th { min-width: 76px; max-width: 130px; }
	th:first-child { min-width: 120px; }
</style>
