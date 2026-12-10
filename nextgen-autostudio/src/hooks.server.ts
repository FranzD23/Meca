import { error, redirect, type Handle } from '@sveltejs/kit';
import { getDb, recordAuditLog } from '$lib/server/db';
import { ensureDatabaseSeeded } from '$lib/server/db/seed';
import { SESSION_COOKIE_NAME, validateSessionCookie } from '$lib/server/security/auth';
import { sha256, verifyCustomerPortalToken } from '$lib/server/security/crypto';
import type { UserRole } from '$lib/types';

const ADMIN_PATHS = ['/dashboard', '/inventario', '/facturacion', '/auditoria'];
const OPERATIVO_RECEPTION_PATHS = ['/patio'];
const OPERATIVO_WORKSHOP_PATHS = ['/taller', '/ia'];

function matchesPrefix(pathname: string, prefixes: string[]): boolean {
	return prefixes.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

function defaultHomeForRole(role: UserRole): string {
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

export const handle: Handle = async ({ event, resolve }) => {
	ensureDatabaseSeeded();

	const { pathname } = event.url;
	const sessionCookie = event.cookies.get(SESSION_COOKIE_NAME);
	event.locals.user = validateSessionCookie(sessionCookie);
	event.locals.customerAccess = null;

	// 1. Capa 1: Validación de Token Dinámico QR / WhatsApp sin contraseña
	if (pathname.startsWith('/reparacion/') || pathname.startsWith('/api/cliente/')) {
		const segments = pathname.split('/').filter(Boolean);
		const token = pathname.startsWith('/reparacion/') ? segments[1] : segments[2];
		if (token) {
			const payload = verifyCustomerPortalToken(token);
			if (payload) {
				const db = getDb();
				const dbToken = db
					.prepare(
						`SELECT id, expires_at, revoked_at FROM customer_tokens
						 WHERE jwt_jti = ? AND token_hash = ?`
					)
					.get(payload.jti, sha256(token)) as
					| { id: string; expires_at: string; revoked_at: string | null }
					| undefined;

				if (
					dbToken &&
					!dbToken.revoked_at &&
					new Date(dbToken.expires_at).getTime() > Date.now()
				) {
					db.prepare('UPDATE customer_tokens SET last_accessed_at = ? WHERE id = ?').run(
						new Date().toISOString(),
						dbToken.id
					);
					event.locals.customerAccess = payload;
				}
			}
		}
	}

	// 2. Capa 3: Control RBAC & MFA para Panel de Administración Central (/dashboard, /inventario, /facturacion, /auditoria)
	if (matchesPrefix(pathname, ADMIN_PATHS)) {
		const user = event.locals.user;
		if (!user) {
			throw redirect(303, `/login?next=${encodeURIComponent(pathname)}`);
		}
		if (user.mfaEnabled && !user.mfaVerified) {
			throw redirect(303, `/2fa?next=${encodeURIComponent(pathname)}`);
		}
		if (user.role !== 'GERENTE' && user.role !== 'GESTOR') {
			recordAuditLog({
				actorId: user.id,
				actorRole: user.role,
				action: 'RBAC_ACCESS_DENIED',
				entityType: 'route',
				entityId: pathname
			});
			throw redirect(303, defaultHomeForRole(user.role));
		}

		// El GESTOR contable tiene acceso estrictamente de solo lectura y no puede mutar datos
		if (user.role === 'GESTOR') {
			if (pathname.startsWith('/inventario') && event.request.method !== 'GET') {
				throw error(403, 'Acceso denegado: el rol GESTOR es de solo lectura.');
			}
			if (event.request.method !== 'GET') {
				recordAuditLog({
					actorId: user.id,
					actorRole: user.role,
					action: 'RBAC_READONLY_VIOLATION',
					entityType: 'route',
					entityId: pathname
				});
				throw error(403, 'Acción bloqueada: el perfil GESTOR contable solo dispone de permisos de lectura.');
			}
		}
	}

	// 3. Capa 2: Control RBAC para PWA Operativa de Patio y Taller
	if (
		matchesPrefix(pathname, OPERATIVO_RECEPTION_PATHS) ||
		matchesPrefix(pathname, OPERATIVO_WORKSHOP_PATHS)
	) {
		const user = event.locals.user;
		if (!user) {
			throw redirect(303, `/login?next=${encodeURIComponent(pathname)}`);
		}
		if (user.mfaEnabled && !user.mfaVerified) {
			throw redirect(303, `/2fa?next=${encodeURIComponent(pathname)}`);
		}
		if (user.role === 'GESTOR') {
			throw redirect(303, '/facturacion');
		}
		if (matchesPrefix(pathname, OPERATIVO_RECEPTION_PATHS)) {
			if (user.role !== 'GERENTE' && user.role !== 'RECEPCION') {
				throw redirect(303, defaultHomeForRole(user.role));
			}
		}
	}

	// 4. API endpoints RBAC protection (/api/operativo/*, /api/admin/*)
	if (pathname.startsWith('/api/operativo/')) {
		const user = event.locals.user;
		if (!user || (user.mfaEnabled && !user.mfaVerified)) {
			throw error(401, 'Sesión operativa no autenticada.');
		}
		if (user.role === 'GESTOR') {
			throw error(403, 'Rol GESTOR sin acceso operativo.');
		}
	}

	if (pathname.startsWith('/api/admin/')) {
		const user = event.locals.user;
		if (!user || (user.mfaEnabled && !user.mfaVerified)) {
			throw error(401, 'Sesión administrativa no autenticada.');
		}
		if (user.role !== 'GERENTE' && user.role !== 'GESTOR') {
			throw error(403, 'Requiere rol GERENTE o GESTOR.');
		}
		if (user.role === 'GESTOR' && event.request.method !== 'GET') {
			throw error(403, 'Rol GESTOR es de solo lectura.');
		}
	}

	const response = await resolve(event);
	response.headers.set('X-Content-Type-Options', 'nosniff');
	response.headers.set('X-Frame-Options', 'SAMEORIGIN');
	response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
	return response;
};
