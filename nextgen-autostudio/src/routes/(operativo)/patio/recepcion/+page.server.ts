import { getDb } from '$lib/server/db';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	const db = getDb();
	const mechanics = db
		.prepare("SELECT id, full_name FROM users WHERE role = 'MECANICO' AND active = 1 ORDER BY full_name ASC")
		.all() as Array<{ id: string; full_name: string }>;

	const recentPlates = db
		.prepare('SELECT plate, vin, brand, model FROM vehicles ORDER BY created_at DESC LIMIT 4')
		.all() as Array<{ plate: string; vin: string; brand: string; model: string }>;

	return {
		mechanics,
		recentPlates
	};
};
