import { error, fail } from '@sveltejs/kit';
import { getDb } from '$lib/server/db';
import { updateWorkOrderStatus } from '$lib/server/services/work-orders';
import type { AdminKanbanOrder, OrderStatus } from '$lib/types';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	const user = locals.user;
	if (!user) throw error(401, 'No autenticado');

	const db = getDb();
	const orders = db
		.prepare(
			`SELECT wo.*, v.plate, v.vin, v.brand, v.model, v.year, v.fuel_type, v.mileage,
			        c.full_name as customer_name, u.full_name as mechanic_name,
			        COALESCE((SELECT SUM(quantity * unit_price) FROM work_order_items WHERE work_order_id = wo.id AND approval_status = 'APROBADO'), 0) as approved_total,
			        COALESCE((SELECT SUM(duration_seconds) FROM time_logs WHERE work_order_id = wo.id), 0) as logged_seconds
			 FROM work_orders wo
			 JOIN vehicles v ON v.id = wo.vehicle_id
			 JOIN customers c ON c.id = wo.customer_id
			 LEFT JOIN users u ON u.id = wo.assigned_mechanic_id
			 ORDER BY wo.updated_at DESC`
		)
		.all() as unknown as Array<Omit<AdminKanbanOrder, 'stayHours'>>;

	const now = Date.now();
	const enriched: AdminKanbanOrder[] = orders.map((o) => {
		const createdMs = new Date(String(o.created_at)).getTime();
		const stayHours = Math.max(0.1, (now - createdMs) / 3600000);
		return {
			...o,
			stayHours: Number(stayHours.toFixed(1))
		};
	});

	const productivity = db
		.prepare(
			`SELECT u.full_name, COUNT(DISTINCT wo.id) as orders_count,
			        COALESCE(SUM(tl.duration_seconds), 0) as total_seconds
			 FROM users u
			 LEFT JOIN work_orders wo ON wo.assigned_mechanic_id = u.id
			 LEFT JOIN time_logs tl ON tl.mechanic_id = u.id
			 WHERE u.role = 'MECANICO'
			 GROUP BY u.id`
		)
		.all() as Array<{ full_name: string; orders_count: number; total_seconds: number }>;

	const totalApprovedRevenue = enriched.reduce((sum, o) => sum + Number(o.approved_total || 0), 0);
	const lowStockCount = (
		db.prepare('SELECT COUNT(*) as cnt FROM inventory_items WHERE stock_qty <= min_reorder_qty').get() as {
			cnt: number;
		}
	).cnt;

	return {
		isReadOnly: user.role === 'GESTOR',
		userRole: user.role,
		orders: enriched,
		productivity,
		kpis: {
			totalOrders: enriched.length,
			totalApprovedRevenue,
			lowStockCount,
			avgStayHours:
				enriched.length > 0
					? Number((enriched.reduce((s, o) => s + o.stayHours, 0) / enriched.length).toFixed(1))
					: 0
		}
	};
};

export const actions: Actions = {
	moveKanban: async ({ request, locals }) => {
		const user = locals.user;
		if (!user || user.role !== 'GERENTE') {
			return fail(403, { message: 'Solo el Gerente puede modificar el tablero Kanban.' });
		}
		const fd = await request.formData();
		const workOrderId = String(fd.get('workOrderId') || '');
		const status = String(fd.get('status') || '') as OrderStatus;
		if (!workOrderId || !['RECEPCION', 'DIAGNOSTICO', 'EN_REPARACION', 'LISTO_ENTREGA'].includes(status)) {
			return fail(400, { message: 'Estado inválido.' });
		}
		updateWorkOrderStatus(workOrderId, status, user.id, user.role);
		return { moved: true };
	}
};
