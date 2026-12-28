let timer: ReturnType<typeof setTimeout>;
export const toast = $state({ text: '', undo: null as (() => void) | null });
export function say(text: string, undo: (() => void) | null = null) {
	toast.text = text;
	toast.undo = undo;
	clearTimeout(timer);
	timer = setTimeout(() => (toast.text = ''), undo ? 6000 : 4000);
}
/** Führt eine Aktion aus und zeigt ihren Fehler an. Gibt zurück, ob sie geklappt hat. */
export async function attempt(fn: () => Promise<unknown>): Promise<boolean> {
	try {
		await fn();
		return true;
	} catch (e) {
		say(e instanceof Error ? e.message : 'Das hat nicht geklappt');
		return false;
	}
}
