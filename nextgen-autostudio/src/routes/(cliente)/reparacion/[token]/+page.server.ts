import { error, fail } from '@sveltejs/kit';
import { getDb, recordAuditLog } from '$lib/server/db';
import { deductStockForApprovedItem } from '$lib/server/services/work-orders';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, params }) => {
	const access = locals.customerAccess;
	if (!access) {
		throw error(401, 'Enlace QR o token expirado, revocado o inválido. Solicita un nuevo enlace al taller.');
	}

	const db = getDb();
	const order = db
		.prepare(
			`SELECT wo.*, v.plate, v.vin, v.brand, v.model, v.year, v.color, v.mileage, v.next_service_mileage, v.fuel_type,
			        c.full_name as customer_name, c.email as customer_email, c.phone as customer_phone, c.tax_id as customer_tax_id,
			        u.full_name as mechanic_name
			 FROM work_orders wo
			 JOIN vehicles v ON v.id = wo.vehicle_id
			 JOIN customers c ON c.id = wo.customer_id
			 LEFT JOIN users u ON u.id = wo.assigned_mechanic_id
			 WHERE wo.id = ? AND wo.customer_id = ?`
		)
		.get(access.orderId, access.sub) as Record<string, unknown> | undefined;

	if (!order) {
		throw error(404, 'Orden de reparación no encontrada para este token.');
	}

	const items = db
		.prepare(
			`SELECT id, item_type, description, quantity, unit_price, estimated_minutes, approval_status, approved_at
			 FROM work_order_items
			 WHERE work_order_id = ?
			 ORDER BY created_at ASC`
		)
		.all(access.orderId) as Array<{
		id: string;
		item_type: 'MANO_OBRA' | 'REPUESTO';
		description: string;
		quantity: number;
		unit_price: number;
		estimated_minutes: number;
		approval_status: 'PENDIENTE' | 'APROBADO' | 'RECHAZADO';
		approved_at: string | null;
	}>;

	const evidences = db
		.prepare(
			`SELECT id, evidence_type, pair_group_id, caption, file_url, created_at
			 FROM media_evidences
			 WHERE work_order_id = ?
			 ORDER BY created_at ASC`
		)
		.all(access.orderId) as Array<{
		id: string;
		evidence_type: string;
		pair_group_id: string | null;
		caption: string;
		file_url: string;
		created_at: string;
	}>;

	const pastOrders = db
		.prepare(
			`SELECT wo.id, wo.order_number, wo.status, wo.mileage_at_intake, wo.created_at,
			        inv.id as invoice_id, inv.invoice_number, inv.total as invoice_total, inv.regime
			 FROM work_orders wo
			 LEFT JOIN invoices inv ON inv.work_order_id = wo.id
			 WHERE wo.vehicle_id = ? AND wo.id != ?
			 ORDER BY wo.created_at DESC`
		)
		.all(order.vehicle_id as string, access.orderId) as Array<Record<string, unknown>>;

	const currentInvoices = db
		.prepare('SELECT id, invoice_number, regime, total, status, created_at FROM invoices WHERE work_order_id = ?')
		.all(access.orderId) as Array<{
		id: string;
		invoice_number: string;
		regime: string;
		total: number;
		status: string;
		created_at: string;
	}>;

	const kmRemaining = Number(order.next_service_mileage) - Number(order.mileage);

	return {
		token: params.token,
		order,
		items,
		evidences,
		pastOrders,
		currentInvoices,
		preventiveAlert:
			kmRemaining <= 1500
				? {
						kmRemaining: Math.max(0, kmRemaining),
						nextServiceMileage: Number(order.next_service_mileage),
						message:
							kmRemaining <= 0
								? `Mantenimiento preventivo vencido (${Number(order.mileage).toLocaleString()} km alcanzados).`
								: `Próximo mantenimiento preventivo en ${kmRemaining.toLocaleString()} km (a los ${Number(order.next_service_mileage).toLocaleString()} km).`
					}
				: null
	};
};

export const actions: Actions = {
	decideItem: async ({ request, locals }) => {
		const access = locals.customerAccess;
		if (!access) return fail(401, { message: 'Token de cliente inválido o expirado.' });

		const formData = await request.formData();
		const itemId = String(formData.get('itemId') || '');
		const decision = String(formData.get('decision') || '');

		if (!itemId || (decision !== 'APROBADO' && decision !== 'RECHAZADO')) {
			return fail(400, { message: 'Solicitud de aprobación inválida.' });
		}

		const db = getDb();
		const item = db
			.prepare('SELECT id, approval_status, description FROM work_order_items WHERE id = ? AND work_order_id = ?')
			.get(itemId, access.orderId) as
			| { id: string; approval_status: string; description: string }
			| undefined;

		if (!item) return fail(404, { message: 'Ítem no pertenece a esta orden.' });

		const approvedAt = decision === 'APROBADO' ? new Date().toISOString() : null;
		db.prepare('UPDATE work_order_items SET approval_status = ?, approved_at = ? WHERE id = ?').run(
			decision,
			approvedAt,
			item.id
		);

		recordAuditLog({
			actorId: access.sub,
			actorRole: 'CLIENTE_TOKEN',
			action: `CUSTOMER_ITEM_${decision}`,
			entityType: 'work_order_item',
			entityId: item.id,
			previousValues: { approval_status: item.approval_status },
			newValues: { approval_status: decision, description: item.description }
		});

		let stockAlert: string | undefined;
		if (decision === 'APROBADO') {
			const stockRes = deductStockForApprovedItem(item.id, access.sub, 'CLIENTE_TOKEN');
			stockAlert = stockRes.lowStockAlert;
		}

		return {
			success: true,
			itemId: item.id,
			decision,
			stockAlert
		};
	}
};
