<script lang="ts">
	import Avatar from '#lib/components/Avatar.svelte';
	import Mark from '#lib/components/Mark.svelte';
	import Segment from '#lib/components/Segment.svelte';
	import { LANGUAGES } from '#lib/i18n/index.ts';
	import { ACCENTS, L, prefs, savePrefs, type Accent, type Prefs } from '#lib/settings.svelte.ts';
	import { say } from '#lib/toast.svelte.ts';

	function set<K extends keyof Prefs>(key: K, value: Prefs[K]) {
		prefs[key] = value;
		savePrefs();
		say(L().settings.saved);
	}
	const accents = Object.keys(ACCENTS) as Accent[];
</script>

<svelte:head><title>{L().settings.title}</title></svelte:head>

<div class="w stack">
	<h1>{L().settings.title}</h1>
	<p class="intro">{L().settings.intro}</p>

	<section class="panel fields">
		<h2>{L().settings.language}</h2>
		<div class="langs" role="radiogroup" aria-label={L().settings.language}>
			{#each LANGUAGES as l (l.code)}
				<button type="button" role="radio" aria-checked={prefs.lang === l.code} lang={l.code} onclick={() => set('lang', l.code)}>{l.name}</button>
			{/each}
		</div>
		<p class="mute">{L().settings.languageHint}</p>
	</section>

	<section class="panel fields">
		<h2>{L().settings.look}</h2>
		<div class="f">{L().settings.theme}
			<Segment label={L().settings.theme} options={[['system', L().settings.themeSystem], ['light', L().settings.themeLight], ['dark', L().settings.themeDark]]} value={prefs.theme} onchange={(v) => set('theme', v)} />
		</div>
		<div class="f">{L().settings.accent}
			<div class="accents" role="radiogroup" aria-label={L().settings.accent}>
				{#each accents as a (a)}
					<button type="button" role="radio" aria-checked={prefs.accent === a} aria-label={L().settings.accents[a]} title={L().settings.accents[a]} style:--a={ACCENTS[a]} onclick={() => set('accent', a)}></button>
				{/each}
			</div>
		</div>
		<div class="f">{L().settings.size}
			<Segment label={L().settings.size} options={[['normal', L().settings.sizeNormal], ['large', L().settings.sizeLarge]]} value={prefs.size} onchange={(v) => set('size', v)} />
		</div>
	</section>

	<section class="panel fields">
		<h2>{L().settings.display}</h2>
		<label class="toggle">
			<input type="checkbox" checked={prefs.shapes} onchange={(e) => set('shapes', e.currentTarget.checked)} />
			<span><b>{L().settings.shapes}</b><br /><span class="mute">{L().settings.shapesHint}</span></span>
			<span class="demo" aria-hidden="true">{#each [0, 1, 2, 3, 4] as i (i)}<Mark {i} />{/each}</span>
		</label>
		<label class="toggle">
			<input type="checkbox" checked={prefs.pictures} onchange={(e) => set('pictures', e.currentTarget.checked)} />
			<span><b>{L().settings.pictures}</b><br /><span class="mute">{L().settings.picturesHint}</span></span>
			<span class="demo" aria-hidden="true"><Avatar picture="p:fox" name="" size={26} /><Avatar picture="p:panda" name="" size={26} /><Avatar picture="p:octopus" name="" size={26} /></span>
		</label>
		<label class="toggle">
			<input type="checkbox" checked={prefs.motion === 'reduced'} onchange={(e) => set('motion', e.currentTarget.checked ? 'reduced' : 'full')} />
			<span><b>{L().settings.motion}</b><br /><span class="mute">{L().settings.motionHint}</span></span>
		</label>
	</section>
</div>

<style>
	.intro { max-width: 64ch; }
	.fields h2 { margin-bottom: -4px; }
	.langs { display: flex; flex-wrap: wrap; gap: 8px; }
	.langs [aria-checked='true'] { background: var(--pri); border-color: var(--pri); color: var(--onpri); }
	.accents { display: flex; flex-wrap: wrap; gap: 10px; }
	.accents button { width: 44px; height: 44px; padding: 0; border-radius: 50%; background: var(--a); border: 3px solid var(--line); }
	.accents button:hover { background: var(--a); filter: brightness(1.05); }
	.accents [aria-checked='true'] { border-color: var(--ink); box-shadow: inset 0 0 0 3px var(--panel); }
	.toggle { display: flex; gap: 14px; align-items: center; width: 100%; cursor: pointer; flex-wrap: wrap; }
	.toggle > span:nth-child(2) { flex: 1 1 240px; }
	.toggle input { width: 24px; min-height: 24px; accent-color: var(--pri); flex: none; }
	.demo { display: flex; gap: 6px; align-items: center; }
</style>
