import { de } from './de.ts';
import { en } from './en.ts';

/** English is the reference: every other language has the same keys. */
export type Messages = typeof en;
type DeepPartial<T> = { [K in keyof T]?: T[K] extends (...a: never[]) => unknown ? T[K] : T[K] extends object ? DeepPartial<T[K]> : T[K] };

/**
 * Available languages. To add one, create a file next to en.ts that exports a (Deep)Partial<Messages>
 * and add it here. Missing texts fall back to English.
 */
export const LANGUAGES = [
	{ code: 'en', name: 'English', locale: 'en-GB', messages: en as DeepPartial<Messages> },
	{ code: 'de', name: 'Deutsch', locale: 'de-DE', messages: de as DeepPartial<Messages> }
] as const;
export type Lang = (typeof LANGUAGES)[number]['code'];
export const isLang = (v: unknown): v is Lang => LANGUAGES.some((l) => l.code === v);

function merge<T extends object>(base: T, over: DeepPartial<T> | undefined): T {
	if (!over) return base;
	const out = { ...base } as Record<string, unknown>;
	for (const [k, v] of Object.entries(over)) {
		const b = (base as Record<string, unknown>)[k];
		// Lists (like colour names) are replaced as a whole, objects are merged key by key
		out[k] = v && typeof v === 'object' && !Array.isArray(v) && b && typeof b === 'object' ? merge(b as object, v as object) : v;
	}
	return out as T;
}
const cache = new Map<Lang, Messages>();
export function messages(lang: Lang): Messages {
	let m = cache.get(lang);
	if (!m) cache.set(lang, (m = merge(en, LANGUAGES.find((l) => l.code === lang)?.messages)));
	return m;
}
export const localeOf = (lang: Lang) => LANGUAGES.find((l) => l.code === lang)?.locale ?? 'en-GB';

/** Picks the best supported language from an Accept-Language header. */
export function fromHeader(header: string | null): Lang {
	for (const part of (header ?? '').split(',')) {
		const code = part.split(';')[0].trim().slice(0, 2).toLowerCase();
		if (isLang(code)) return code;
	}
	return 'en';
}
