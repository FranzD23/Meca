import { error, fail } from '@sveltejs/kit';
import { listWorkOrdersForUser, updateWorkOrderStatus } from '$lib/server/services/work-orders';
import type { OrderStatus } from '$lib/types';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	const user = locals.user;
	if (!user) throw error(401, 'No autenticado');

	const orders = listWorkOrdersForUser(user);
	return {
		userRole: user.role,
		userName: user.fullName,
		orders
	};
};

export const actions: Actions = {
	changeStatus: async ({ request, locals }) => {
		const user = locals.user;
		if (!user || user.role === 'GESTOR') return fail(403, { message: 'Sin permiso.' });

		const fd = await request.formData();
		const workOrderId = String(fd.get('workOrderId') || '');
		const status = String(fd.get('status') || '') as OrderStatus;
		if (!workOrderId || !['RECEPCION', 'DIAGNOSTICO', 'EN_REPARACION', 'LISTO_ENTREGA'].includes(status)) {
			return fail(400, { message: 'Estado inválido.' });
		}

		updateWorkOrderStatus(workOrderId, status, user.id, user.role);
		return { statusUpdated: true };
	}
};
