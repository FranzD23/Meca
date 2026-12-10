import { error, json } from '@sveltejs/kit';
import { getDb, recordAuditLog } from '$lib/server/db';
import { parseAutoPilotCommand } from '$lib/server/ai/autopilot';
import { addWorkOrderItem, updateWorkOrderStatus } from '$lib/server/services/work-orders';
import type { AutoPilotDraftAction, OrderStatus } from '$lib/types';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ locals, request }) => {
	const user = locals.user;
	if (!user || user.role === 'GESTOR') {
		throw error(403, 'Acceso no autorizado a AutoPilot.');
	}

	const body = (await request.json()) as {
		mode: 'PARSE' | 'COMMIT';
		workOrderId: string;
		command?: string;
		draft?: AutoPilotDraftAction;
	};

	const db = getDb();
	const order = db
		.prepare('SELECT id, assigned_mechanic_id, intake_notes FROM work_orders WHERE id = ?')
		.get(body.workOrderId) as
		| { id: string; assigned_mechanic_id: string | null; intake_notes: string }
		| undefined;

	if (!order) {
		return json({ message: 'Orden no encontrada.' }, { status: 404 });
	}
	if (user.role === 'MECANICO' && order.assigned_mechanic_id !== user.id) {
		throw error(403, 'RBAC: Un mecánico solo puede operar sus órdenes asignadas.');
	}

	if (body.mode === 'PARSE') {
		const parsed = parseAutoPilotCommand(body.command || '', body.workOrderId);
		return json(parsed);
	}

	if (body.mode === 'COMMIT' && body.draft) {
		const draft = body.draft;
		if (draft.actionType === 'ADD_LABOR') {
			addWorkOrderItem({
				workOrderId: body.workOrderId,
				itemType: 'MANO_OBRA',
				description: String(draft.payload.description || 'Mano de obra AutoPilot'),
				quantity: 1,
				unitPrice: Number(draft.payload.unitPrice || 75),
				estimatedMinutes: Number(draft.payload.estimatedMinutes || 45),
				actorId: user.id,
				actorRole: user.role
			});
		} else if (draft.actionType === 'ADD_PART') {
			addWorkOrderItem({
				workOrderId: body.workOrderId,
				itemType: 'REPUESTO',
				description: String(draft.payload.description || 'Repuesto AutoPilot'),
				quantity: Number(draft.payload.quantity || 1),
				unitPrice: Number(draft.payload.unitPrice || 45),
				estimatedMinutes: 0,
				actorId: user.id,
				actorRole: user.role
			});
		} else if (draft.actionType === 'UPDATE_STATUS') {
			updateWorkOrderStatus(
				body.workOrderId,
				String(draft.payload.status) as OrderStatus,
				user.id,
				user.role
			);
		} else if (draft.actionType === 'ADD_NOTE') {
			const updatedNotes = `${order.intake_notes}\n[AutoPilot]: ${String(draft.payload.note || '')}`.trim();
			db.prepare("UPDATE work_orders SET intake_notes = ?, updated_at = datetime('now') WHERE id = ?").run(
				updatedNotes,
				body.workOrderId
			);
			recordAuditLog({
				actorId: user.id,
				actorRole: user.role,
				action: 'AUTOPILOT_ADD_NOTE',
				entityType: 'work_order',
				entityId: body.workOrderId,
				newValues: { note: draft.payload.note }
			});
		}

		return json({ committed: true, actionType: draft.actionType });
	}

	return json({ message: 'Modo inválido.' }, { status: 400 });
};
