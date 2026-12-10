import { getDb, recordAuditLog } from '$lib/server/db';
import { generateId } from '$lib/server/security/crypto';
import type {
	ApprovalStatus,
	OrderItemType,
	OrderStatus,
	SessionUser,
	TimeLogRow,
	WorkOrderRow
} from '$lib/types';

export interface SanitizedWorkOrderItem {
	id: string;
	workOrderId: string;
	itemType: OrderItemType;
	inventoryItemId: string | null;
	description: string;
	quantity: number;
	unitCost?: number; // Omitido completamente para el rol MECANICO
	unitPrice?: number; // Omitido para el rol MECANICO si política oculta métricas financieras
	estimatedMinutes: number;
	approvalStatus: ApprovalStatus;
	stockDeducted: boolean;
}

export interface WorkOrderWithDetails extends WorkOrderRow {
	items: SanitizedWorkOrderItem[];
	timeLogs: TimeLogRow[];
}

/**
 * Obtiene órdenes aplicando estrictamente el control RBAC de visibilidad:
 * - MECANICO solo ve sus órdenes asignadas y NUNCA recibe unit_cost ni totales financieros.
 */
export function listWorkOrdersForUser(user: SessionUser): WorkOrderWithDetails[] {
	const db = getDb();
	const isMechanic = user.role === 'MECANICO';

	const whereClause = isMechanic ? 'WHERE wo.assigned_mechanic_id = ?' : '';
	const params = isMechanic ? [user.id] : [];

	const orders = db
		.prepare(
			`SELECT wo.*, v.plate, v.vin, v.brand, v.model, v.year, v.fuel_type, v.mileage,
			        c.full_name as customer_name, u.full_name as mechanic_name
			 FROM work_orders wo
			 JOIN vehicles v ON v.id = wo.vehicle_id
			 JOIN customers c ON c.id = wo.customer_id
			 LEFT JOIN users u ON u.id = wo.assigned_mechanic_id
			 ${whereClause}
			 ORDER BY wo.created_at DESC`
		)
		.all(...params) as unknown as WorkOrderRow[];

	const itemStmt = db.prepare(
		'SELECT * FROM work_order_items WHERE work_order_id = ? ORDER BY created_at ASC'
	);
	const timeStmt = db.prepare(
		`SELECT tl.*, u.full_name as mechanic_name
		 FROM time_logs tl
		 JOIN users u ON u.id = tl.mechanic_id
		 WHERE tl.work_order_id = ?
		 ORDER BY tl.started_at DESC`
	);

	return orders.map((order) => {
		const rawItems = itemStmt.all(order.id) as Array<Record<string, unknown>>;
		const items: SanitizedWorkOrderItem[] = rawItems.map((it) => {
			const base: SanitizedWorkOrderItem = {
				id: it.id as string,
				workOrderId: it.work_order_id as string,
				itemType: it.item_type as OrderItemType,
				inventoryItemId: (it.inventory_item_id as string) || null,
				description: it.description as string,
				quantity: Number(it.quantity),
				estimatedMinutes: Number(it.estimated_minutes),
				approvalStatus: it.approval_status as ApprovalStatus,
				stockDeducted: Number(it.stock_deducted) === 1
			};
			// RBAC: Ocultar costos y precios financieros al mecánico
			if (!isMechanic) {
				base.unitCost = Number(it.unit_cost);
				base.unitPrice = Number(it.unit_price);
			}
			return base;
		});

		const timeLogs = timeStmt.all(order.id) as unknown as TimeLogRow[];
		return {
			...order,
			items,
			timeLogs
		};
	});
}

/**
 * Deduce automáticamente inventario cuando un ítem REPUESTO pasa a APROBADO y aún no se ha descontado.
 */
export function deductStockForApprovedItem(itemId: string, actorId: string, actorRole: string): { deducted: boolean; lowStockAlert?: string } {
	const db = getDb();
	const item = db
		.prepare('SELECT * FROM work_order_items WHERE id = ?')
		.get(itemId) as
		| {
				id: string;
				item_type: string;
				inventory_item_id: string | null;
				quantity: number;
				approval_status: string;
				stock_deducted: number;
		  }
		| undefined;

	if (!item || item.item_type !== 'REPUESTO' || !item.inventory_item_id || item.stock_deducted === 1) {
		return { deducted: false };
	}

	const inv = db
		.prepare('SELECT * FROM inventory_items WHERE id = ?')
		.get(item.inventory_item_id) as
		| { id: string; sku: string; name: string; stock_qty: number; min_reorder_qty: number }
		| undefined;

	if (!inv) return { deducted: false };

	const newQty = Math.max(0, inv.stock_qty - Math.ceil(item.quantity));
	db.prepare("UPDATE inventory_items SET stock_qty = ?, updated_at = datetime('now') WHERE id = ?").run(
		newQty,
		inv.id
	);
	db.prepare('UPDATE work_order_items SET stock_deducted = 1 WHERE id = ?').run(item.id);

	recordAuditLog({
		actorId,
		actorRole,
		action: 'AUTO_DEDUCT_INVENTORY',
		entityType: 'inventory_item',
		entityId: inv.id,
		previousValues: { stock_qty: inv.stock_qty },
		newValues: { stock_qty: newQty, workOrderItemId: item.id }
	});

	if (newQty <= inv.min_reorder_qty) {
		return {
			deducted: true,
			lowStockAlert: `Stock crítico en ${inv.sku} (${inv.name}): quedan ${newQty} uds.`
		};
	}
	return { deducted: true };
}

export function addWorkOrderItem(params: {
	workOrderId: string;
	itemType: OrderItemType;
	description: string;
	quantity: number;
	unitPrice: number;
	unitCost?: number;
	estimatedMinutes: number;
	inventoryItemId?: string | null;
	actorId: string;
	actorRole: string;
}): string {
	const db = getDb();
	const id = generateId('woi');

	let resolvedInventoryId = params.inventoryItemId || null;
	let resolvedCost = params.unitCost ?? 0;

	if (params.itemType === 'REPUESTO' && !resolvedInventoryId) {
		const invMatch = db
			.prepare('SELECT id, unit_cost FROM inventory_items WHERE lower(name) LIKE lower(?) LIMIT 1')
			.get(`%${params.description.slice(0, 18)}%`) as { id: string; unit_cost: number } | undefined;
		if (invMatch) {
			resolvedInventoryId = invMatch.id;
			resolvedCost = invMatch.unit_cost;
		}
	}

	db.prepare(
		`INSERT INTO work_order_items
		 (id, work_order_id, item_type, inventory_item_id, description, quantity, unit_cost, unit_price, estimated_minutes, approval_status, created_by)
		 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'PENDIENTE', ?)`
	).run(
		id,
		params.workOrderId,
		params.itemType,
		resolvedInventoryId,
		params.description,
		params.quantity,
		resolvedCost,
		params.unitPrice,
		params.estimatedMinutes,
		params.actorId
	);

	recordAuditLog({
		actorId: params.actorId,
		actorRole: params.actorRole,
		action: 'ADD_WORK_ORDER_ITEM',
		entityType: 'work_order_item',
		entityId: id,
		newValues: {
			workOrderId: params.workOrderId,
			itemType: params.itemType,
			description: params.description,
			unitPrice: params.unitPrice,
			estimatedMinutes: params.estimatedMinutes
		}
	});

	return id;
}

export function updateWorkOrderStatus(
	workOrderId: string,
	newStatus: OrderStatus,
	actorId: string,
	actorRole: string
): void {
	const db = getDb();
	const prev = db.prepare('SELECT status FROM work_orders WHERE id = ?').get(workOrderId) as
		| { status: string }
		| undefined;
	if (!prev) return;

	db.prepare("UPDATE work_orders SET status = ?, updated_at = datetime('now') WHERE id = ?").run(
		newStatus,
		workOrderId
	);

	recordAuditLog({
		actorId,
		actorRole,
		action: 'UPDATE_ORDER_STATUS',
		entityType: 'work_order',
		entityId: workOrderId,
		previousValues: { status: prev.status },
		newValues: { status: newStatus }
	});
}
