import { listGames } from '#lib/server/db.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = () => ({ games: listGames().filter((g) => !g.archived) });
