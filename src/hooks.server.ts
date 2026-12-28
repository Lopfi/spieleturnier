import { redirect } from '@sveltejs/kit';
import type { Handle } from '@sveltejs/kit/hooks';
import { messages } from '#lib/i18n/index.ts';
import { COOKIE, htmlAttrs, parsePrefs } from '#lib/settings.svelte.ts';

/** Old German addresses, so bookmarks from earlier versions keep working. */
const OLD = [
	[/^\/turnier\/([^/]+)\/spielen$/, '/tournament/$1/play'],
	[/^\/turnier\//, '/tournament/'],
	[/^\/spieler$/, '/players'],
	[/^\/spiele$/, '/games']
] as const;

export const handle: Handle = async ({ event, resolve }) => {
	const path = event.url.pathname;
	for (const [from, to] of OLD)
		if (from.test(path)) redirect(308, path.replace(from, to) + event.url.search);

	const prefs = parsePrefs(event.cookies.get(COOKIE), event.request.headers.get('accept-language'));
	event.locals.prefs = prefs;
	event.locals.m = messages(prefs.lang);
	const attrs = Object.entries(htmlAttrs(prefs)).map(([k, v]) => `${k}="${v}"`).join(' ');
	return resolve(event, { transformPageChunk: ({ html }) => html.replace('%html.attrs%', attrs) });
};
