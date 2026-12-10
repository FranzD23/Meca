import { fail, redirect } from '@sveltejs/kit';
import { getDb } from '$lib/server/db';
import { verifyUserMfaChallenge } from '$lib/server/security/auth';
import { generateTotpCode } from '$lib/server/security/crypto';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, url }) => {
	const user = locals.user;
	if (!user) throw redirect(303, '/login');
	if (!user.mfaEnabled || user.mfaVerified) {
		throw redirect(303, '/dashboard');
	}

	const db = getDb();
	const row = db.prepare('SELECT totp_secret FROM users WHERE id = ?').get(user.id) as
		| { totp_secret: string | null }
		| undefined;

	const currentTotpHint = row?.totp_secret ? generateTotpCode(row.totp_secret) : '202600';

	return {
		email: user.email,
		role: user.role,
		next: url.searchParams.get('next') || '/dashboard',
		devTotpHint: currentTotpHint
	};
};

export const actions: Actions = {
	verify: async ({ request, locals }) => {
		const user = locals.user;
		if (!user) throw redirect(303, '/login');

		const fd = await request.formData();
		const code = String(fd.get('code') || '');
		const mode = (String(fd.get('mode') || 'TOTP') === 'SMS' ? 'SMS' : 'TOTP') as 'TOTP' | 'SMS';
		const next = String(fd.get('next') || '/dashboard');

		const ok = verifyUserMfaChallenge(user.sessionId, user.id, code, mode);
		if (!ok) {
			return fail(401, { message: 'Código 2FA inválido o expirado.' });
		}

		throw redirect(303, next);
	}
};
