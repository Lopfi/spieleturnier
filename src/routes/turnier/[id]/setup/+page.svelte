<script lang="ts">
	import AddMatch from '#lib/components/AddMatch.svelte';
	import AddPlayers from '#lib/components/AddPlayers.svelte';
	import ConfirmButton from '#lib/components/ConfirmButton.svelte';
	import IconButton from '#lib/components/IconButton.svelte';
	import Mark from '#lib/components/Mark.svelte';
	import MatchRow from '#lib/components/MatchRow.svelte';
	import Segment from '#lib/components/Segment.svelte';
	import Stepper from '#lib/components/Stepper.svelte';
	import WheelDialog from '#lib/components/WheelDialog.svelte';
	import { addTeam, color, fitTeams, members, mixTeams, nextTeam, playerName, shuffle, trim, unassigned } from '#lib/rules.ts';
	import { useTournament } from '#lib/tournament.svelte.ts';
	import type { Player } from '#lib/types.ts';

	const t = useTournament();
	let teamWheel: WheelDialog;

	const inRoster = $derived(new Set(t.d.roster.map((r) => r.p)));
	const others = $derived(t.players.filter((p) => !p.archived && !inRoster.has(p.id)).sort((a, b) => a.name.localeCompare(b.name, 'de')));
	const library = $derived(t.games.filter((g) => !g.archived).sort((a, b) => a.name.localeCompare(b.name, 'de')));
	const open = $derived(unassigned(t));
	const free = $derived(t.d.teams.reduce((s, x) => s + Math.max(0, x.size - members(t, x.id).length), 0));
	const target = $derived(nextTeam(t.d));

	function join(ids: string[]) {
		ids = ids.filter((id) => !inRoster.has(id));
		if (!ids.length) return;
		t.commit((d) => {
			d.roster.push(...ids.map((p) => ({ p, team: null })));
			while (d.teams.reduce((s, x) => s + x.size, 0) < d.roster.length) addTeam(d);
		});
	}
	function added(list: Player[]) {
		t.addPlayersToLibrary(list);
		join(list.map((p) => p.id));
	}
	function assign(p: string, id: string) {
		t.commit((d) => {
			const r = d.roster.find((x) => x.p === p);
			if (!r) return;
			r.team = id || null;
			const to = d.teams.find((x) => x.id === id);
			if (to) to.size = Math.max(to.size, d.roster.filter((x) => x.team === id).length);
		});
	}
	function drawTeam(item: { id: string; name: string }) {
		const to = nextTeam(t.d);
		t.commit((d) => { const r = d.roster.find((x) => x.p === item.id); if (r) r.team = to.id; });
		return `${item.name} spielt für ${to.name}`;
	}

	const mixable = $derived(t.d.matches.filter((m) => !m.results.length));
	const mixGames = () => t.commit((d) => { const rest = shuffle(d.matches.filter((m) => !m.results.length)); d.matches = [...d.matches.filter((m) => m.results.length), ...rest]; }, 'Reihenfolge gemischt');
	const rename = (el: HTMLInputElement, old: string, set: (v: string) => void) => { const v = el.value.trim(); if (v && v !== old) t.commit(() => set(v)); else el.value = old; };
</script>

<div class="w stack">
	<div class="row title">
		<h1 class="grow">Turnier einrichten</h1>
		<label class="f">Name des Turniers<input maxlength="50" value={t.name} onchange={(e) => rename(e.currentTarget, t.name, (v) => (t.name = v))} /></label>
	</div>

	<section class="panel fields">
		<div class="row full"><h2 class="grow">Spieler</h2><span class="mute">{t.d.roster.length} dabei</span></div>
		{#if others.length}
			<div class="full">
				<p class="f">Aus der Spielerliste dazuholen</p>
				<div class="row chips">
					{#each others as p (p.id)}<button onclick={() => join([p.id])}>{p.name}</button>{/each}
					{#if others.length > 1}<button class="p" onclick={() => join(others.map((p) => p.id))}>Alle dazuholen</button>{/if}
				</div>
			</div>
		{/if}
		<div class="full"><p class="f">Neue Spieler</p><AddPlayers onadded={added} /></div>
		<div class="roster">
			{#each t.d.roster as r (r.p)}
				{const name = $derived(playerName(t, r.p))}
				{const mine = $derived(t.d.teams.find((x) => x.id === r.team))}
				<div>
					{#if mine}<Mark i={mine.color} />{:else}<span class="dot"></span>{/if}<b class="grow">{name}</b>
					<select aria-label="Team von {name}" value={r.team ?? ''} onchange={(e) => assign(r.p, e.currentTarget.value)}>
						<option value="">Kein Team</option>{#each t.d.teams as x (x.id)}<option value={x.id}>{x.name}</option>{/each}
					</select>
					<IconButton icon="x" label="{name} aus dem Turnier nehmen" onclick={() => t.commit((d) => { d.roster = d.roster.filter((x) => x.p !== r.p); }, `${name} ist raus`)} />
				</div>
			{/each}
		</div>
	</section>

	<section class="panel fields">
		<div class="row full">
			<h2 class="grow">Teams</h2>
			<span class="row"><b>Spieler pro Team</b><Stepper label="Teamgröße" value={t.d.size} onchange={(v) => t.commit((d) => { d.size = v; fitTeams(d); })} /></span>
			<button onclick={() => t.commit(addTeam)}>Team hinzufügen</button>
		</div>
		{#if t.d.roster.length}
			<div class="row">
				<button class="p" disabled={!open.length || !target} onclick={() => teamWheel.open()}>Per Glücksrad zuteilen</button>
				<button onclick={() => t.commit((d) => { if (!d.teams.length) fitTeams(d); mixTeams(d); }, 'Teams neu gemischt')}>Alle zufällig verteilen</button>
				<button disabled={open.length === t.d.roster.length} onclick={() => t.commit((d) => d.roster.forEach((r) => (r.team = null)))}>Zuteilung leeren</button>
			</div>
		{:else}
			<p class="mute">Sobald Spieler dabei sind, entstehen hier passende Teams.</p>
		{/if}
		{#if open.length > free}<p class="warn">Spieler ohne freien Platz: {open.length - free}. Füge ein Team hinzu oder mach ein Team größer.</p>{/if}
		<div class="teams">
			{#each t.d.teams as x (x.id)}
				{const m = $derived(members(t, x.id))}
				<div class="team" style:--c={color(x.color)}>
					<div class="cap">
						<span class="shape"><Mark i={x.color} light size={22} /></span>
						<input value={x.name} maxlength="24" aria-label="Teamname" onchange={(e) => rename(e.currentTarget, x.name, (v) => (x.name = v))} />
						<IconButton icon="x" label="{x.name} löschen" onclick={() => t.commit((d) => { d.teams = d.teams.filter((o) => o.id !== x.id); trim(d); }, 'Team gelöscht')} />
					</div>
					<ul class="list">
						{#each m as p (p)}<li><b class="grow">{playerName(t, p)}</b><IconButton icon="x" label="{playerName(t, p)} aus dem Team nehmen" onclick={() => assign(p, '')} /></li>{/each}
						{#each { length: Math.max(0, x.size - m.length) }}<li class="mute">Freier Platz</li>{/each}
						<li><span class="mute grow">Plätze</span><Stepper label="Plätze in {x.name}" value={x.size} onchange={(v) => t.commit((d) => { x.size = v; trim(d); })} /></li>
					</ul>
				</div>
			{/each}
		</div>
	</section>

	<section class="panel fields">
		<div class="row full">
			<h2 class="grow">Spiele</h2>
			<Segment label="Reihenfolge" options={[['fixed', 'Feste Reihenfolge'], ['wheel', 'Glücksrad vor jedem Spiel']]} value={t.d.order} onchange={(v) => t.commit((d) => (d.order = v))} />
		</div>
		<AddMatch />
		{#if t.d.order === 'fixed' && mixable.length > 1}<button onclick={mixGames}>Reihenfolge zufällig mischen</button>{/if}
		<ol class="full matches">
			{#each t.d.matches as m, i (m.id)}<MatchRow {m} {i} {library} />{:else}<p class="mute">Noch keine Spiele im Turnier.</p>{/each}
		</ol>
	</section>
	<div class="row"><ConfirmButton label="Alle Ergebnisse löschen" confirm="Wirklich alle löschen?" onconfirm={() => t.commit((d) => d.matches.forEach((m) => { m.results = []; m.snap = null; m.drawn = false; }), 'Ergebnisse gelöscht')} /></div>
</div>

<WheelDialog bind:this={teamWheel} title="Wer kommt in welches Team?" many items={open.map((id) => ({ id, name: playerName(t, id) }))} hint={target ? `Gezogen wird für ${target.name}` : null} ondraw={drawTeam} />

<style>
	.title { align-items: flex-end; }
	.title h1 { flex-basis: 260px; }
	.title label { flex: 0 1 320px; }
	.full { width: 100%; }
	.chips { margin-top: 6px; }
	.roster { width: 100%; display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 320px), 1fr)); gap: 8px 24px; }
	.roster > div { display: flex; gap: 8px; align-items: center; }
	.roster select { flex: 0 0 45%; }
	.teams { width: 100%; display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 230px), 1fr)); gap: 12px; }
	.team { border-radius: 14px; overflow: hidden; background: var(--soft); }
	.cap { background: var(--c); color: #fff; padding: 8px; display: flex; gap: 4px; }
	.cap .shape { display: grid; place-items: center; padding: 0 4px; }
	.cap input { background: transparent; border-color: #fff8; font-weight: 800; }
	.cap :global(button:hover) { background: #0003; }
	.team ul { padding: 4px 12px 10px; }
	.team li { padding: 2px 0; min-height: 44px; }
	.matches { margin: 0; padding: 0; list-style: none; }
</style>
