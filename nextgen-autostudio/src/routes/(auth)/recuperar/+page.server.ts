import { fail } from '@sveltejs/kit';
import { getDb, recordAuditLog } from '$lib/server/db';
import type { Actions } from './$types';

export const actions: Actions = {
	recover: async ({ request }) => {
		const fd = await request.formData();
		const email = String(fd.get('email') || '').trim();
		if (!email) return fail(400, { message: 'Introduce un correo válido.' });

		const db = getDb();
		const user = db.prepare('SELECT id, role FROM users WHERE lower(email) = lower(?)').get(email) as
			| { id: string; role: string }
			| undefined;

		if (user) {
			recordAuditLog({
				actorId: user.id,
				actorRole: user.role,
				action: 'PASSWORD_RECOVERY_REQUESTED',
				entityType: 'user',
				entityId: user.id
			});
		}

		return {
			sent: true,
			message: `Si ${email} corresponde a una cuenta activa, se ha enviado un enlace temporal de recuperación.`
		};
	}
};
