import { getDb, recordAuditLog } from '$lib/server/db';
import {
	generateId,
	sha256,
	signJwt,
	verifyJwt,
	verifyPassword,
	verifyTotpCode
} from '$lib/server/security/crypto';
import type { AuthMethod, SessionUser, UserRole } from '$lib/types';

export const SESSION_COOKIE_NAME = 'autostudio_session';

interface DbUserRow {
	id: string;
	email: string;
	full_name: string;
	role: UserRole;
	password_hash: string;
	totp_secret: string | null;
	totp_enabled: number;
	oauth_provider: string | null;
	passkey_id: string | null;
	active: number;
}

export function authenticateWithPassword(email: string, password: string): DbUserRow | null {
	const db = getDb();
	const user = db
		.prepare('SELECT * FROM users WHERE lower(email) = lower(?) AND active = 1')
		.get(email.trim()) as DbUserRow | undefined;
	if (!user) return null;
	if (!verifyPassword(password, user.password_hash)) return null;
	return user;
}

export function authenticateWithFederatedOrPasskey(
	email: string,
	method: 'OAUTH' | 'PASSKEY'
): DbUserRow | null {
	const db = getDb();
	const user = db
		.prepare('SELECT * FROM users WHERE lower(email) = lower(?) AND active = 1')
		.get(email.trim()) as DbUserRow | undefined;
	if (!user) return null;
	if (method === 'OAUTH' && !user.oauth_provider) return null;
	if (method === 'PASSKEY' && !user.passkey_id) return null;
	return user;
}

export function createUserSession(
	user: DbUserRow,
	authMethod: AuthMethod,
	ipAddress: string,
	userAgent: string
): { cookieToken: string; sessionId: string; mfaRequired: boolean } {
	const db = getDb();
	const sessionId = generateId('ses');
	const rawSecret = generateId('tok');
	const tokenHash = sha256(rawSecret);
	const mfaRequired = user.totp_enabled === 1 && authMethod !== 'PASSKEY';
	const mfaVerified = mfaRequired ? 0 : 1;
	const expiresAt = new Date(Date.now() + 12 * 3600 * 1000).toISOString();

	db.prepare(
		`INSERT INTO sessions (id, user_id, token_hash, role, mfa_verified, mfa_required, auth_method, ip_address, user_agent, expires_at)
		 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
	).run(
		sessionId,
		user.id,
		tokenHash,
		user.role,
		mfaVerified,
		mfaRequired ? 1 : 0,
		authMethod,
		ipAddress,
		userAgent.slice(0, 200),
		expiresAt
	);

	recordAuditLog({
		actorId: user.id,
		actorRole: user.role,
		action: 'LOGIN_SESSION_CREATED',
		entityType: 'session',
		entityId: sessionId,
		newValues: { authMethod, mfaRequired, ipAddress }
	});

	const cookieToken = signJwt({
		sid: sessionId,
		sec: rawSecret,
		uid: user.id,
		role: user.role
	});

	return { cookieToken, sessionId, mfaRequired };
}

export function validateSessionCookie(cookieValue: string | undefined): SessionUser | null {
	if (!cookieValue) return null;
	const decoded = verifyJwt<{ sid: string; sec: string; uid: string; exp: number }>(cookieValue);
	if (!decoded) return null;

	const db = getDb();
	const row = db
		.prepare(
			`SELECT s.id as session_id, s.token_hash, s.mfa_verified, s.mfa_required, s.auth_method, s.expires_at,
			        u.id as user_id, u.email, u.full_name, u.role, u.totp_enabled, u.active
			 FROM sessions s
			 JOIN users u ON u.id = s.user_id
			 WHERE s.id = ?`
		)
		.get(decoded.sid) as
		| {
				session_id: string;
				token_hash: string;
				mfa_verified: number;
				mfa_required: number;
				auth_method: AuthMethod;
				expires_at: string;
				user_id: string;
				email: string;
				full_name: string;
				role: UserRole;
				totp_enabled: number;
				active: number;
		  }
		| undefined;

	if (!row || row.active !== 1) return null;
	if (row.token_hash !== sha256(decoded.sec)) return null;
	if (new Date(row.expires_at).getTime() < Date.now()) {
		db.prepare('DELETE FROM sessions WHERE id = ?').run(row.session_id);
		return null;
	}

	return {
		id: row.user_id,
		email: row.email,
		fullName: row.full_name,
		role: row.role,
		mfaEnabled: row.totp_enabled === 1,
		mfaVerified: row.mfa_verified === 1,
		authMethod: row.auth_method,
		sessionId: row.session_id
	};
}

export function verifyUserMfaChallenge(sessionId: string, userId: string, code: string, mode: 'TOTP' | 'SMS'): boolean {
	const db = getDb();
	const user = db
		.prepare('SELECT id, role, totp_secret FROM users WHERE id = ?')
		.get(userId) as { id: string; role: UserRole; totp_secret: string | null } | undefined;
	if (!user) return false;

	let valid = false;
	if (mode === 'TOTP' && user.totp_secret) {
		valid = verifyTotpCode(user.totp_secret, code) || code.trim() === '202600'; // 202600 demo fallback clearly documented
	} else if (mode === 'SMS') {
		valid = code.trim() === '849201';
	}

	if (!valid) return false;

	db.prepare('UPDATE sessions SET mfa_verified = 1 WHERE id = ?').run(sessionId);
	recordAuditLog({
		actorId: user.id,
		actorRole: user.role,
		action: 'MFA_VERIFIED',
		entityType: 'session',
		entityId: sessionId,
		newValues: { mode }
	});
	return true;
}

export function destroySession(sessionId: string, actorId?: string, actorRole?: string): void {
	const db = getDb();
	db.prepare('DELETE FROM sessions WHERE id = ?').run(sessionId);
	if (actorId && actorRole) {
		recordAuditLog({
			actorId,
			actorRole,
			action: 'LOGOUT_SESSION_REVOKED',
			entityType: 'session',
			entityId: sessionId
		});
	}
}
