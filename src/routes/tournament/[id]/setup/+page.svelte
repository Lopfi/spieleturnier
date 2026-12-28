<script lang="ts">
	import { api } from '#lib/api.ts';
	import AddMatch from '#lib/components/AddMatch.svelte';
	import AddPlayers from '#lib/components/AddPlayers.svelte';
	import Avatar from '#lib/components/Avatar.svelte';
	import ConfirmButton from '#lib/components/ConfirmButton.svelte';
	import IconButton from '#lib/components/IconButton.svelte';
	import Mark from '#lib/components/Mark.svelte';
	import MatchRow from '#lib/components/MatchRow.svelte';
	import PictureButton from '#lib/components/PictureButton.svelte';
	import Segment from '#lib/components/Segment.svelte';
	import Stepper from '#lib/components/Stepper.svelte';
	import WheelDialog from '#lib/components/WheelDialog.svelte';
	import { addSavedTeam, addTeam, color, fitTeams, members, mixTeams, nextTeam, playerName, playerPicture, shuffle, trim, unassigned } from '#lib/rules.ts';
	import { L, prefs } from '#lib/settings.svelte.ts';
	import { attempt, say } from '#lib/toast.svelte.ts';
	import { useTournament } from '#lib/tournament.svelte.ts';
	import type { Player, SavedTeam, Team } from '#lib/types.ts';

	const t = useTournament();
	let teamWheel: WheelDialog;

	const inRoster = $derived(new Set(t.d.roster.map((r) => r.p)));
	const byName = (a: { name: string }, b: { name: string }) => a.name.localeCompare(b.name);
	const others = $derived(t.players.filter((p) => !p.archived && !inRoster.has(p.id)).sort(byName));
	const library = $derived(t.games.filter((g) => !g.archived).sort(byName));
	const savedLeft = $derived(t.saved.filter((s) => !s.archived && !t.d.teams.some((x) => x.saved === s.id)));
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
		return L().setup.playsFor(item.name, to.name);
	}
	function useSaved(id: string) {
		const s = t.saved.find((x) => x.id === id);
		if (s) t.commit((d) => addSavedTeam(d, s), L().setup.savedTeamAdded(s.name));
	}
	/** Saves a tournament team to the team library, or updates its entry there. */
	async function saveToLibrary(x: Team) {
		const input = { name: x.name, color: x.color, picture: x.picture ?? null, members: members(t, x.id) };
		const known = x.saved && t.saved.some((s) => s.id === x.saved);
		await attempt(async () => {
			const s = await api<SavedTeam>(known ? 'PUT' : 'POST', known ? `/api/teams/${x.saved}` : '/api/teams', input);
			t.addTeamToLibrary(s);
			if (!known) t.commit(() => (x.saved = s.id));
			say(known ? L().setup.libraryUpdated(x.name) : L().setup.librarySaved(x.name));
		});
	}

	const mixable = $derived(t.d.matches.filter((m) => !m.results.length));
	const mixGames = () => t.commit((d) => { const rest = shuffle(d.matches.filter((m) => !m.results.length)); d.matches = [...d.matches.filter((m) => m.results.length), ...rest]; }, L().setup.orderMixed);
	const rename = (el: HTMLInputElement, old: string, set: (v: string) => void) => { const v = el.value.trim(); if (v && v !== old) t.commit(() => set(v)); else el.value = old; };
</script>

<div class="w stack">
	<div class="row title">
		<PictureButton picture={t.d.picture} name={t.name} color={color(3)} size={64} square label={L().setup.tournamentPicture} onchange={(p) => t.commit((d) => (d.picture = p))} />
		<h1 class="grow">{L().setup.title}</h1>
		<label class="f">{L().setup.name}<input maxlength="50" value={t.name} onchange={(e) => rename(e.currentTarget, t.name, (v) => (t.name = v))} /></label>
	</div>

	<section class="panel fields">
		<div class="row full"><h2 class="grow">{L().setup.players}</h2><span class="mute">{L().setup.inCount(t.d.roster.length)}</span></div>
		{#if others.length}
			<div class="full">
				<p class="f">{L().setup.fromLibrary}</p>
				<div class="row chips">
					{#each others as p (p.id)}<button onclick={() => join([p.id])}>{#if prefs.pictures && p.picture}<Avatar picture={p.picture} name={p.name} size={24} />{/if}{p.name}</button>{/each}
					{#if others.length > 1}<button class="p" onclick={() => join(others.map((p) => p.id))}>{L().setup.addAll}</button>{/if}
				</div>
			</div>
		{/if}
		<div class="full"><p class="f">{L().setup.newPlayers}</p><AddPlayers onadded={added} /></div>
		<div class="roster">
			{#each t.d.roster as r (r.p)}
				{const name = $derived(playerName(t, r.p))}
				{const mine = $derived(t.d.teams.find((x) => x.id === r.team))}
				<div>
					{#if prefs.pictures}<Avatar picture={playerPicture(t, r.p)} {name} color={mine ? color(mine.color) : undefined} size={30} />{/if}
					{#if mine}<Mark i={mine.color} />{:else}<span class="dot"></span>{/if}<b class="grow">{name}</b>
					<select aria-label={L().setup.teamOf(name)} value={r.team ?? ''} onchange={(e) => assign(r.p, e.currentTarget.value)}>
						<option value="">{L().setup.noTeam}</option>{#each t.d.teams as x (x.id)}<option value={x.id}>{x.name}</option>{/each}
					</select>
					<IconButton icon="x" label={L().setup.removeFromTournament(name)} onclick={() => t.commit((d) => { d.roster = d.roster.filter((x) => x.p !== r.p); }, L().setup.playerOut(name))} />
				</div>
			{/each}
		</div>
	</section>

	<section class="panel fields">
		<div class="row full">
			<h2 class="grow">{L().setup.teams}</h2>
			<span class="row"><b>{L().setup.perTeam}</b><Stepper label={L().setup.teamSize} value={t.d.size} onchange={(v) => t.commit((d) => { d.size = v; fitTeams(d); })} /></span>
			<button onclick={() => t.commit(addTeam)}>{L().setup.addTeam}</button>
			{#if savedLeft.length}
				<select class="saved" aria-label={L().setup.addSaved} value="" onchange={(e) => { const v = e.currentTarget.value; e.currentTarget.value = ''; if (v) useSaved(v); }}>
					<option value="">{L().setup.addSaved}</option>
					{#each savedLeft as s (s.id)}<option value={s.id}>{s.name}</option>{/each}
				</select>
			{/if}
		</div>
		{#if t.d.roster.length}
			<div class="row">
				<button class="p" disabled={!open.length || !target} onclick={() => teamWheel.open()}>{L().setup.byWheel}</button>
				<button onclick={() => t.commit((d) => { if (!d.teams.length) fitTeams(d); mixTeams(d); }, L().setup.teamsMixed)}>{L().setup.mixAll}</button>
				<button disabled={open.length === t.d.roster.length} onclick={() => t.commit((d) => d.roster.forEach((r) => (r.team = null)))}>{L().setup.clearTeams}</button>
			</div>
		{:else}
			<p class="mute">{L().setup.teamsAppear}</p>
		{/if}
		{#if open.length > free}<p class="warn">{L().setup.noRoom(open.length - free)}</p>{/if}
		<div class="teams">
			{#each t.d.teams as x (x.id)}
				{const m = $derived(members(t, x.id))}
				<div class="team" style:--c={color(x.color)}>
					<div class="cap">
						<PictureButton picture={x.picture} name={x.name} color="#0003" size={40} label={L().pictures.changeFor(x.name)} onchange={(p) => t.commit(() => (x.picture = p))} />
						<span class="shape"><Mark i={x.color} light size={22} /></span>
						<input value={x.name} maxlength="24" aria-label={L().teams.name} onchange={(e) => rename(e.currentTarget, x.name, (v) => (x.name = v))} />
						<IconButton icon="x" label={L().common.remove(x.name)} onclick={() => t.commit((d) => { d.teams = d.teams.filter((o) => o.id !== x.id); trim(d); }, L().setup.teamDeleted)} />
					</div>
					<ul class="list">
						{#each m as p (p)}<li>{#if prefs.pictures}<Avatar picture={playerPicture(t, p)} name={playerName(t, p)} color={color(x.color)} size={26} />{/if}<b class="grow">{playerName(t, p)}</b><IconButton icon="x" label={L().setup.removeFromTeam(playerName(t, p))} onclick={() => assign(p, '')} /></li>{/each}
						{#each { length: Math.max(0, x.size - m.length) }}<li class="mute">{L().setup.freeSpot}</li>{/each}
						<li><span class="mute grow">{L().setup.spots}</span><Stepper label={L().setup.spotsIn(x.name)} value={x.size} onchange={(v) => t.commit((d) => { x.size = v; trim(d); })} /></li>
						<li><button class="small" onclick={() => saveToLibrary(x)}>{x.saved && t.saved.some((s) => s.id === x.saved) ? L().setup.updateLibrary : L().setup.saveToLibrary}</button></li>
					</ul>
				</div>
			{/each}
		</div>
	</section>

	<section class="panel fields">
		<div class="row full">
			<h2 class="grow">{L().setup.games}</h2>
			<Segment label={L().setup.order} options={[['fixed', L().setup.fixedOrder], ['wheel', L().setup.wheelOrder]]} value={t.d.order} onchange={(v) => t.commit((d) => (d.order = v))} />
		</div>
		<AddMatch />
		{#if t.d.order === 'fixed' && mixable.length > 1}<button onclick={mixGames}>{L().setup.mixOrder}</button>{/if}
		<ol class="full matches">
			{#each t.d.matches as m, i (m.id)}<MatchRow {m} {i} {library} />{:else}<p class="mute">{L().setup.noGames}</p>{/each}
		</ol>
	</section>
	<div class="row"><ConfirmButton label={L().setup.deleteAllResults} confirm={L().setup.reallyAll} onconfirm={() => t.commit((d) => d.matches.forEach((m) => { m.results = []; m.snap = null; m.drawn = false; }), L().setup.resultsDeleted)} /></div>
</div>

<WheelDialog bind:this={teamWheel} title={L().setup.wheelTitle} many items={open.map((id) => ({ id, name: playerName(t, id) }))} hint={target ? L().setup.drawingFor(target.name) : null} ondraw={drawTeam} />

<style>
	.title { align-items: flex-end; gap: 16px; }
	.title h1 { flex-basis: 260px; }
	.title label { flex: 0 1 320px; }
	.full { width: 100%; }
	.chips { margin-top: 6px; }
	.chips button { gap: 8px; }
	.roster { width: 100%; display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 340px), 1fr)); gap: 8px 24px; }
	.roster > div { display: flex; gap: 8px; align-items: center; }
	.roster select { flex: 0 0 42%; }
	.saved { width: auto; max-width: 100%; font-weight: 700; }
	.teams { width: 100%; display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 250px), 1fr)); gap: 12px; }
	.team { border-radius: 14px; overflow: hidden; background: var(--soft); }
	.cap { background: var(--c); color: #fff; padding: 10px 4px 10px 12px; display: flex; gap: 8px; align-items: center; }
	.cap .shape { display: grid; place-items: center; flex: none; padding-left: 2px; }
	.cap input { flex: 1; min-width: 0; width: auto; padding-inline: 8px; text-overflow: ellipsis; background: transparent; border-color: #fff8; font-weight: 800; color: #fff; }
	.cap :global(button:hover) { background: #0003; }
	.cap > :global(button:last-child) { width: 36px; }
	.team ul { padding: 4px 12px 10px; }
	.team li { padding: 2px 0; min-height: 44px; gap: 8px; }
	.small { min-height: 36px; padding: 4px 12px; font-size: 14px; }
	.matches { margin: 0; padding: 0; list-style: none; }
</style>
