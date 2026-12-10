import { error, fail } from '@sveltejs/kit';
import { getDb } from '$lib/server/db';
import { runDiagnosticInference } from '$lib/server/ai/diagnostic-service';
import { addWorkOrderItem, listWorkOrdersForUser } from '$lib/server/services/work-orders';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	const user = locals.user;
	if (!user || user.role === 'GESTOR') throw error(403, 'Acceso restringido.');

	const orders = listWorkOrdersForUser(user);
	return { orders };
};

export const actions: Actions = {
	analyze: async ({ request, locals }) => {
		const user = locals.user;
		if (!user || user.role === 'GESTOR') return fail(403, { message: 'No autorizado.' });

		const fd = await request.formData();
		const workOrderId = String(fd.get('workOrderId') || '');
		const obdCode = String(fd.get('obdCode') || '');
		const symptoms = String(fd.get('symptoms') || '');

		const db = getDb();
		const ctx = db
			.prepare(
				`SELECT v.brand, v.model, v.year, v.fuel_type, v.mileage, v.plate, v.vin,
				        c.full_name, c.email, c.phone, c.tax_id
				 FROM work_orders wo
				 JOIN vehicles v ON v.id = wo.vehicle_id
				 JOIN customers c ON c.id = wo.customer_id
				 WHERE wo.id = ?`
			)
			.get(workOrderId) as Record<string, unknown> | undefined;

		const diagnostic = await runDiagnosticInference({
			obdCode,
			symptoms,
			vehicleMeta: {
				brand: ctx ? String(ctx.brand) : 'Genérico',
				model: ctx ? String(ctx.model) : '',
				year: ctx ? Number(ctx.year) : undefined,
				fuelType: ctx ? String(ctx.fuel_type) : undefined,
				mileage: ctx ? Number(ctx.mileage) : undefined
			},
			piiHints: ctx
				? {
						customerName: String(ctx.full_name),
						customerEmail: String(ctx.email),
						customerPhone: String(ctx.phone),
						customerTaxId: String(ctx.tax_id),
						plate: String(ctx.plate),
						vin: String(ctx.vin)
					}
				: {}
		});

		return {
			diagnostic,
			selectedOrderId: workOrderId
		};
	},

	insertLabor: async ({ request, locals }) => {
		const user = locals.user;
		if (!user || user.role === 'GESTOR') return fail(403, { message: 'No autorizado.' });

		const fd = await request.formData();
		const workOrderId = String(fd.get('workOrderId') || '');
		const description = String(fd.get('description') || '');
		const estimatedMinutes = Number(fd.get('estimatedMinutes') || 60);
		const unitPrice = Number(fd.get('unitPrice') || 80);
		const itemType = String(fd.get('itemType') || 'MANO_OBRA') as 'MANO_OBRA' | 'REPUESTO';

		if (!workOrderId || !description) return fail(400, { message: 'Datos incompletos.' });

		addWorkOrderItem({
			workOrderId,
			itemType,
			description,
			quantity: 1,
			unitPrice,
			estimatedMinutes,
			actorId: user.id,
			actorRole: user.role
		});

		return {
			insertedMessage: `${itemType === 'MANO_OBRA' ? 'Mano de obra' : 'Repuesto'} "${description}" (${estimatedMinutes} min) añadido a la orden en 1-clic.`
		};
	}
};
