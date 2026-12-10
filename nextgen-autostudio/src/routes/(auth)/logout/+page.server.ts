import { redirect } from '@sveltejs/kit';
import { destroySession, SESSION_COOKIE_NAME } from '$lib/server/security/auth';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, cookies }) => {
	if (locals.user) {
		destroySession(locals.user.sessionId, locals.user.id, locals.user.role);
	}
	cookies.delete(SESSION_COOKIE_NAME, { path: '/' });
	throw redirect(303, '/login');
};
