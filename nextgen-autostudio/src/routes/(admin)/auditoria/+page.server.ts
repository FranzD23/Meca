import { error } from '@sveltejs/kit';
import { getDb } from '$lib/server/db';
import { sha256 } from '$lib/server/security/crypto';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	const user = locals.user;
	if (!user) throw error(401, 'No autenticado');

	const db = getDb();
	const rowsAsc = db
		.prepare('SELECT * FROM audit_logs ORDER BY rowid ASC')
		.all() as Array<{
		id: string;
		actor_id: string;
		actor_role: string;
		action: string;
		entity_type: string;
		entity_id: string;
		previous_values_json: string | null;
		new_values_json: string | null;
		prev_entry_hash: string;
		entry_hash: string;
		created_at: string;
	}>;

	let chainValid = true;
	let expectedPrev = 'GENESIS_BLOCK_NEXTGEN_AUTOSTUDIO';
	for (const row of rowsAsc) {
		const recomputed = sha256(
			JSON.stringify({
				id: row.id,
				actorId: row.actor_id,
				actorRole: row.actor_role,
				action: row.action,
				entityType: row.entity_type,
				entityId: row.entity_id,
				prevJson: row.previous_values_json,
				newJson: row.new_values_json,
				prevHash: row.prev_entry_hash,
				createdAt: row.created_at
			})
		);
		if (row.prev_entry_hash !== expectedPrev || row.entry_hash !== recomputed) {
			chainValid = false;
			break;
		}
		expectedPrev = row.entry_hash;
	}

	return {
		chainValid,
		logs: [...rowsAsc].reverse()
	};
};
