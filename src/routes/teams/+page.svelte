<script lang="ts">
	import { refreshAll } from '$app/navigation';
	import { api } from '#lib/api.ts';
	import Avatar from '#lib/components/Avatar.svelte';
	import ConfirmButton from '#lib/components/ConfirmButton.svelte';
	import IconButton from '#lib/components/IconButton.svelte';
	import Mark from '#lib/components/Mark.svelte';
	import PictureButton from '#lib/components/PictureButton.svelte';
	import { color, colorName, COLORS } from '#lib/rules.ts';
	import { L, prefs } from '#lib/settings.svelte.ts';
	import { attempt } from '#lib/toast.svelte.ts';
	import type { SavedTeam } from '#lib/types.ts';
	let { data } = $props();

	const name = (id: string) => data.players.find((p) => p.id === id)?.name ?? L().common.unknown;
	const picture = (id: string) => data.players.find((p) => p.id === id)?.picture ?? null;
	/** Saves a changed copy of the team. */
	async function save(t: SavedTeam, change: Partial<SavedTeam>) {
		const next = { ...t, ...change };
		await attempt(() => api('PUT', `/api/teams/${t.id}`, { name: next.name, color: next.color, picture: next.picture, members: next.members }));
		await refreshAll();
	}
	async function create() {
		const used = new Set(data.teams.map((t) => t.color));
		const c = COLORS.findIndex((_, i) => !used.has(i));
		const free = c < 0 ? data.teams.length % 12 : c;
		await attempt(() => api('POST', '/api/teams', { name: L().teams.defaultName(colorName(free), 0), color: free, picture: null, members: [] }));
		await refreshAll();
	}
	function rename(t: SavedTeam, el: HTMLInputElement) {
		const v = el.value.trim();
		if (v && v !== t.name) void save(t, { name: v });
		else el.value = t.name;
	}
</script>

<svelte:head><title>{L().teams.title}</title></svelte:head>

<div class="w stack">
	<div class="row"><h1 class="grow">{L().teams.title}</h1><button class="p" onclick={create}>{L().teams.new}</button></div>
	<p class="intro">{L().teams.intro}</p>
	{#if data.teams.length}
		<div class="cards">
			{#each data.teams as t (t.id)}
				{const others = $derived(data.players.filter((p) => !t.members.includes(p.id)))}
				<section class="card" style:--c={color(t.color)}>
					<div class="cap">
						<PictureButton picture={t.picture} name={t.name} color="#0003" size={52} label={L().pictures.changeFor(t.name)} onchange={(p) => save(t, { picture: p })} />
						<input value={t.name} maxlength="24" aria-label={L().teams.name} onchange={(e) => rename(t, e.currentTarget)} />
					</div>
					<div class="body">
						<div class="f">{L().teams.color}
							<div class="swatches" role="radiogroup" aria-label={L().teams.color}>
								{#each COLORS as _, i (i)}
									<button type="button" role="radio" aria-checked={t.color === i} aria-label={colorName(i)} title={colorName(i)} style:--s={color(i)} onclick={() => save(t, { color: i })}>
										<Mark i={i} light size={16} />
									</button>
								{/each}
							</div>
						</div>
						<div class="f">{L().teams.members}
							{#if t.members.length}
								<ul class="list">
									{#each t.members as p (p)}
										<li>{#if prefs.pictures}<Avatar picture={picture(p)} name={name(p)} color={color(t.color)} size={28} />{/if}<span class="grow">{name(p)}</span><IconButton icon="x" label={L().common.remove(name(p))} onclick={() => save(t, { members: t.members.filter((x) => x !== p) })} /></li>
									{/each}
								</ul>
							{:else}<p class="mute">{L().teams.noMembers}</p>{/if}
							{#if others.length}
								<select aria-label={L().teams.addMember} value="" onchange={(e) => { const v = e.currentTarget.value; if (v) void save(t, { members: [...t.members, v] }); }}>
									<option value="">{L().teams.addMember}</option>
									{#each others as p (p.id)}<option value={p.id}>{p.name}</option>{/each}
								</select>
							{/if}
						</div>
						<ConfirmButton label={L().teams.delete} confirm={L().common.reallyDelete} onconfirm={() => attempt(async () => { await api('DELETE', `/api/teams/${t.id}`); await refreshAll(); })} />
					</div>
				</section>
			{/each}
		</div>
	{:else}
		<section class="panel"><p>{L().teams.emptyHint}</p></section>
	{/if}
</div>

<style>
	.intro { max-width: 64ch; }
	.cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr)); gap: 16px; }
	.card { background: var(--panel); border-radius: 18px; overflow: hidden; }
	.cap { background: var(--c); padding: 12px; display: flex; gap: 12px; align-items: center; }
	.cap input { background: transparent; border-color: #fff8; color: #fff; font-weight: 800; font-size: 18px; }
	.body { padding: 14px 16px 16px; display: grid; gap: 16px; justify-items: start; }
	.body .f { width: 100%; }
	.swatches { display: flex; flex-wrap: wrap; gap: 6px; }
	.swatches button { width: 34px; height: 34px; min-height: 0; padding: 0; border-radius: 50%; background: var(--s); border: 3px solid transparent; }
	.swatches button:hover { background: var(--s); filter: brightness(1.1); }
	.swatches button[aria-checked='true'] { border-color: var(--ink); box-shadow: inset 0 0 0 2px var(--panel); }
	.list li { padding: 4px 0; gap: 8px; font-weight: 600; }
</style>
