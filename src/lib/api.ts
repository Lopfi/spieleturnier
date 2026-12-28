/** Ruft die eigene API auf und wirft bei Fehlern eine lesbare Meldung. */
export async function api<T = void>(method: 'POST' | 'PUT' | 'DELETE', url: string, data?: unknown): Promise<T> {
	const res = await fetch(url, {
		method,
		headers: { 'content-type': 'application/json' },
		body: data === undefined ? undefined : JSON.stringify(data)
	}).catch(() => null);
	if (!res) throw new Error('Keine Verbindung zum Server');
	if (!res.ok) throw new Error((await res.json().catch(() => null))?.message ?? 'Das hat nicht geklappt');
	return res.status === 204 ? (undefined as T) : res.json();
}
