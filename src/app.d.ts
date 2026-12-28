import type { Messages } from '#lib/i18n/index.ts';
import type { Prefs } from '#lib/settings.svelte.ts';

declare global {
	namespace App {
		interface Locals {
			prefs: Prefs;
			/** Texts in the language of this request, for error messages */
			m: Messages;
		}
	}
}

export {};
