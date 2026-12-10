import { fail, redirect } from '@sveltejs/kit';
import {
	authenticateWithFederatedOrPasskey,
	authenticateWithPassword,
	createUserSession,
	SESSION_COOKIE_NAME
} from '$lib/server/security/auth';
import type { AuthMethod, UserRole } from '$lib/types';
import type { Actions, PageServerLoad } from './$types';

function homeByRole(role: UserRole): string {
	switch (role) {
		case 'GERENTE':
		case 'GESTOR':
			return '/dashboard';
		case 'RECEPCION':
			return '/patio/recepcion';
		case 'MECANICO':
			return '/taller/ordenes';
	}
}

export const load: PageServerLoad = async ({ locals, url }) => {
	if (locals.user) {
		if (locals.user.mfaEnabled && !locals.user.mfaVerified) {
			throw redirect(303, '/2fa');
		}
		throw redirect(303, homeByRole(locals.user.role));
	}
	return {
		next: url.searchParams.get('next') || ''
	};
};

export const actions: Actions = {
	password: async ({ request, cookies, getClientAddress, url }) => {
		const fd = await request.formData();
		const email = String(fd.get('email') || '');
		const password = String(fd.get('password') || '');
		const next = String(fd.get('next') || url.searchParams.get('next') || '');

		const user = authenticateWithPassword(email, password);
		if (!user) {
			return fail(401, { message: 'Credenciales inválidas o usuario inactivo.' });
		}

		const session = createUserSession(
			user,
			'PASSWORD',
			getClientAddress(),
			request.headers.get('user-agent') || 'Unknown'
		);

		cookies.set(SESSION_COOKIE_NAME, session.cookieToken, {
			path: '/',
			httpOnly: true,
			sameSite: 'lax',
			maxAge: 60 * 60 * 12
		});

		if (session.mfaRequired) {
			throw redirect(303, `/2fa${next ? `?next=${encodeURIComponent(next)}` : ''}`);
		}
		throw redirect(303, next || homeByRole(user.role));
	},

	federated: async ({ request, cookies, getClientAddress, url }) => {
		const fd = await request.formData();
		const email = String(fd.get('email') || '');
		const method = String(fd.get('method') || 'OAUTH') as Extract<AuthMethod, 'OAUTH' | 'PASSKEY'>;
		const next = String(fd.get('next') || url.searchParams.get('next') || '');

		const user = authenticateWithFederatedOrPasskey(email, method);
		if (!user) {
			return fail(401, {
				message: `El usuario ${email} no tiene ${method} vinculado en su cuenta.`
			});
		}

		const session = createUserSession(
			user,
			method,
			getClientAddress(),
			request.headers.get('user-agent') || 'Unknown'
		);

		cookies.set(SESSION_COOKIE_NAME, session.cookieToken, {
			path: '/',
			httpOnly: true,
			sameSite: 'lax',
			maxAge: 60 * 60 * 12
		});

		if (session.mfaRequired) {
			throw redirect(303, `/2fa${next ? `?next=${encodeURIComponent(next)}` : ''}`);
		}
		throw redirect(303, next || homeByRole(user.role));
	}
};
