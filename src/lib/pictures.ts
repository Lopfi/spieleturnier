/**
 * Pictures for players, teams and tournaments. A picture is stored as a string:
 * - `p:<id>`  one of the premade avatars below
 * - `https://…` a link to an image on the web
 * - `data:image/…` an uploaded image, scaled down in the browser before saving
 */
export type Picture = string | null;

export interface Preset { id: string; emoji: string; bg: string }
const P = (id: string, emoji: string, bg: string): Preset => ({ id, emoji, bg });
export const PRESETS: Preset[] = [
	P('fox', '🦊', '#ffd8b0'), P('panda', '🐼', '#d9e4ec'), P('frog', '🐸', '#c8efb4'), P('lion', '🦁', '#ffe08a'),
	P('octopus', '🐙', '#ffc6d9'), P('unicorn', '🦄', '#ecd6ff'), P('turtle', '🐢', '#bfe8d0'), P('penguin', '🐧', '#cfe3ff'),
	P('owl', '🦉', '#e8d6c3'), P('bee', '🐝', '#fff0a0'), P('cat', '🐱', '#ffe3c2'), P('dog', '🐶', '#f2dcc6'),
	P('monkey', '🐵', '#efd2b8'), P('tiger', '🐯', '#ffd49a'), P('koala', '🐨', '#dfe3e8'), P('dragon', '🐉', '#c5ecc4'),
	P('shark', '🦈', '#c4ddf2'), P('sloth', '🦥', '#e0d4c4'), P('hedgehog', '🦔', '#ead8c4'), P('alien', '👽', '#d4f5d0'),
	P('robot', '🤖', '#d6e0f0'), P('ghost', '👻', '#ece8f8'), P('ninja', '🥷', '#d0d0dc'), P('wizard', '🧙', '#dcd0f4'),
	P('dice', '🎲', '#ffd0d0'), P('cards', '🃏', '#f4f0e4'), P('chess', '♟️', '#e4e4e4'), P('puzzle', '🧩', '#c9e6ff'),
	P('joystick', '🕹️', '#ffd6ec'), P('target', '🎯', '#ffe0e0'), P('trophy', '🏆', '#fff1b8'), P('medal', '🥇', '#ffeab0'),
	P('crown', '👑', '#fff0b0'), P('rocket', '🚀', '#d8e2ff'), P('star', '⭐', '#fff4c0'), P('fire', '🔥', '#ffd8c0'),
	P('bolt', '⚡', '#fff2a8'), P('rainbow', '🌈', '#e4f2ff'), P('cactus', '🌵', '#d4f0c8'), P('pizza', '🍕', '#ffe2b8'),
	P('donut', '🍩', '#ffd6e4'), P('party', '🎉', '#f4dcff'), P('guitar', '🎸', '#ffdcc8'), P('ball', '⚽', '#e4f4e4')
];
export const preset = (p: Picture) => (p?.startsWith('p:') ? PRESETS.find((x) => x.id === p.slice(2)) : undefined);
export const isImage = (p: Picture): p is string => !!p && /^(https?:\/\/|data:image\/)/.test(p);

/** Largest accepted picture string (an uploaded 192 px JPEG is about 10–20 kB). */
export const MAX_PICTURE = 400_000;
/** Returns the picture if it is one of the accepted forms, otherwise null. */
export function validPicture(v: unknown): Picture {
	if (typeof v !== 'string' || !v || v.length > MAX_PICTURE) return null;
	if (v.startsWith('p:')) return preset(v) ? v : null;
	if (/^https?:\/\/[^\s"'<>]+$/.test(v)) return v.length <= 2048 ? v : null;
	if (/^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(v)) return v;
	return null;
}

/** Crops an image file to a square and scales it down, so it can be stored in the database. */
export async function shrink(file: File, size = 192): Promise<string> {
	const img = await createImageBitmap(file);
	const side = Math.min(img.width, img.height);
	const canvas = document.createElement('canvas');
	canvas.width = canvas.height = Math.min(size, side);
	canvas.getContext('2d')!.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, canvas.width, canvas.height);
	img.close();
	return canvas.toDataURL('image/jpeg', 0.82);
}

/** Initials for players and teams without a picture. */
export const initials = (name: string) =>
	name.trim().split(/\s+/).filter(Boolean).slice(0, 2).map((w) => [...w][0]?.toUpperCase() ?? '').join('') || '?';
