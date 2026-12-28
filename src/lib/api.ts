import { L } from './settings.svelte.ts';

/** Calls the app's own API and throws a readable message on errors. */
export async function api<T = void>(method: 'POST' | 'PUT' | 'DELETE', url: string, data?: unknown): Promise<T> {
	const res = await fetch(url, {
		method,
		headers: { 'content-type': 'application/json' },
		body: data === undefined ? undefined : JSON.stringify(data)
	}).catch(() => null);
	if (!res) throw new Error(L().errors.offline);
	if (!res.ok) throw new Error((await res.json().catch(() => null))?.message ?? L().errors.generic);
	return res.status === 204 ? (undefined as T) : res.json();
}
