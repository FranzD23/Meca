import { error, json } from '@sveltejs/kit';
import { getDb, recordAuditLog } from '$lib/server/db';
import { generateId } from '$lib/server/security/crypto';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ locals, request }) => {
	const user = locals.user;
	if (!user || user.role === 'GESTOR') {
		throw error(403, 'Acceso no autorizado.');
	}

	const body = (await request.json()) as {
		workOrderId: string;
		durationSeconds: number;
		notes?: string;
	};

	const db = getDb();
	const order = db
		.prepare('SELECT id, assigned_mechanic_id FROM work_orders WHERE id = ?')
		.get(body.workOrderId) as { id: string; assigned_mechanic_id: string | null } | undefined;

	if (!order) return json({ message: 'Orden no encontrada.' }, { status: 404 });
	if (user.role === 'MECANICO' && order.assigned_mechanic_id !== user.id) {
		throw error(403, 'RBAC: Solo puedes fichar tiempo en tus órdenes asignadas.');
	}

	const seconds = Math.max(1, Math.round(Number(body.durationSeconds || 0)));
	const endedAt = new Date().toISOString();
	const startedAt = new Date(Date.now() - seconds * 1000).toISOString();
	const logId = generateId('tl');

	db.prepare(
		`INSERT INTO time_logs (id, work_order_id, mechanic_id, started_at, ended_at, duration_seconds, notes)
		 VALUES (?, ?, ?, ?, ?, ?, ?)`
	).run(logId, body.workOrderId, user.id, startedAt, endedAt, seconds, body.notes || 'Fichaje de cronómetro en taller');

	recordAuditLog({
		actorId: user.id,
		actorRole: user.role,
		action: 'LOG_MECHANIC_TIME',
		entityType: 'time_log',
		entityId: logId,
		newValues: { workOrderId: body.workOrderId, durationSeconds: seconds }
	});

	return json({ success: true, id: logId, durationSeconds: seconds });
};
