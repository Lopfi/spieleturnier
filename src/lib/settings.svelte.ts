import { fromHeader, isLang, localeOf, messages, type Lang } from './i18n/index.ts';

/** Accent colours: the background in light mode and the highlight in dark mode. */
export const ACCENTS = {
	sun: '#ffc91f',
	mint: '#4fd8a0',
	coral: '#ff8a70',
	sky: '#6cc8ff',
	lilac: '#c9a8ff',
	lime: '#c4e43c'
} as const;
export type Accent = keyof typeof ACCENTS;

/** Settings of this device. Stored in a cookie so the server renders pages in the right language and theme. */
export interface Prefs {
	lang: Lang;
	theme: 'system' | 'light' | 'dark';
	accent: Accent;
	size: 'normal' | 'large';
	motion: 'full' | 'reduced';
	/** Show a shape for each team colour, for colour-blind players */
	shapes: boolean;
	/** Show player pictures in lists and standings */
	pictures: boolean;
}
export const COOKIE = 'prefs';
const oneOf = <T extends string>(v: unknown, list: readonly T[], or: T): T => (list.includes(v as T) ? (v as T) : or);

export function parsePrefs(raw: string | undefined, acceptLanguage: string | null): Prefs {
	let o: Record<string, unknown> = {};
	try { o = JSON.parse(raw ?? '{}') ?? {}; } catch { /* broken cookie: use defaults */ }
	return {
		lang: isLang(o.lang) ? o.lang : fromHeader(acceptLanguage),
		theme: oneOf(o.theme, ['system', 'light', 'dark'], 'system'),
		accent: oneOf(o.accent, Object.keys(ACCENTS) as Accent[], 'sun'),
		size: oneOf(o.size, ['normal', 'large'], 'normal'),
		motion: oneOf(o.motion, ['full', 'reduced'], 'full'),
		shapes: o.shapes !== false,
		pictures: o.pictures !== false
	};
}
/** Attributes on <html> that the stylesheet reacts to. */
export const htmlAttrs = (p: Prefs) => ({
	lang: p.lang,
	'data-theme': p.theme,
	'data-accent': p.accent,
	'data-size': p.size,
	'data-motion': p.motion
});

export const prefs = $state<Prefs>(parsePrefs(undefined, null));
/** Texts in the chosen language. Reactive: components update when the language changes. */
export const L = () => messages(prefs.lang);
export const locale = () => localeOf(prefs.lang);

export function savePrefs() {
	document.cookie = `${COOKIE}=${encodeURIComponent(JSON.stringify(prefs))}; path=/; max-age=31536000; samesite=lax`;
	for (const [k, v] of Object.entries(htmlAttrs(prefs))) document.documentElement.setAttribute(k, v);
}
/** The user asked for fewer animations, either here or in the operating system. */
export const still = () => prefs.motion === 'reduced' || (typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches);
