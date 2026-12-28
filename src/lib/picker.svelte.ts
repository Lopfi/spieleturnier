import type { Picture } from './pictures.ts';

/** The one picture chooser of the app (components/PictureDialog.svelte, placed in the root layout). */
export const picker = $state({
	open: false,
	current: null as Picture,
	name: '',
	color: '',
	square: false,
	done: null as ((p: Picture | undefined) => void) | null
});
/** Opens the chooser. Resolves with the new picture, null to remove it, or undefined if cancelled. */
export function choosePicture(o: { current: Picture | undefined; name: string; color?: string; square?: boolean }): Promise<Picture | undefined> {
	picker.done?.(undefined);
	return new Promise((done) => Object.assign(picker, { open: true, current: o.current ?? null, name: o.name, color: o.color ?? '', square: !!o.square, done }));
}
