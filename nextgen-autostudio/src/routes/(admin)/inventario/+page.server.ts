import { error, fail } from '@sveltejs/kit';
import { getDb, recordAuditLog } from '$lib/server/db';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	const user = locals.user;
	if (!user) throw error(401, 'No autenticado');

	const db = getDb();
	const items = db
		.prepare('SELECT * FROM inventory_items ORDER BY (stock_qty <= min_reorder_qty) DESC, name ASC')
		.all() as Array<{
		id: string;
		sku: string;
		name: string;
		category: string;
		stock_qty: number;
		min_reorder_qty: number;
		unit_cost: number;
		unit_price: number;
		location: string;
	}>;

	const alerts = items.filter((i) => i.stock_qty <= i.min_reorder_qty);

	return {
		isReadOnly: user.role === 'GESTOR',
		items,
		alerts
	};
};

export const actions: Actions = {
	restock: async ({ request, locals }) => {
		const user = locals.user;
		if (!user || user.role !== 'GERENTE') {
			return fail(403, { message: 'Solo GERENTE puede modificar stock.' });
		}

		const fd = await request.formData();
		const id = String(fd.get('id') || '');
		const addQty = Math.max(1, Number(fd.get('addQty') || 5));

		const db = getDb();
		const existing = db.prepare('SELECT * FROM inventory_items WHERE id = ?').get(id) as
			| { id: string; stock_qty: number; sku: string }
			| undefined;
		if (!existing) return fail(404, { message: 'Repuesto no encontrado.' });

		const nextQty = existing.stock_qty + addQty;
		db.prepare("UPDATE inventory_items SET stock_qty = ?, updated_at = datetime('now') WHERE id = ?").run(
			nextQty,
			id
		);

		recordAuditLog({
			actorId: user.id,
			actorRole: user.role,
			action: 'INVENTORY_RESTOCK',
			entityType: 'inventory_item',
			entityId: id,
			previousValues: { stock_qty: existing.stock_qty },
			newValues: { stock_qty: nextQty, sku: existing.sku }
		});

		return { restocked: existing.sku, nextQty };
	}
};
