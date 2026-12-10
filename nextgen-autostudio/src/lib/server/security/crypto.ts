import { createHash, createHmac, pbkdf2Sync, randomBytes, timingSafeEqual } from 'node:crypto';
import type { CustomerPortalTokenPayload } from '$lib/types';

const AUTH_SECRET =
	process.env.AUTH_JWT_SECRET || 'nextgen-autostudio-dev-jwt-secret-change-in-prod-2026';
const CLIENT_SECRET =
	process.env.CLIENT_TOKEN_SECRET || 'nextgen-autostudio-client-qr-secret-change-in-prod-2026';

export function sha256(value: string): string {
	return createHash('sha256').update(value).digest('hex');
}

export function generateId(prefix = ''): string {
	const raw = randomBytes(12).toString('hex');
	return prefix ? `${prefix}_${raw}` : raw;
}

export function hashPassword(password: string): string {
	const salt = randomBytes(16).toString('hex');
	const derived = pbkdf2Sync(password, salt, 100000, 32, 'sha256').toString('hex');
	return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
	const [salt, originalHex] = storedHash.split(':');
	if (!salt || !originalHex) return false;
	const derived = pbkdf2Sync(password, salt, 100000, 32, 'sha256');
	const original = Buffer.from(originalHex, 'hex');
	if (derived.length !== original.length) return false;
	return timingSafeEqual(derived, original);
}

function base64UrlEncode(input: Buffer | string): string {
	return Buffer.from(input)
		.toString('base64')
		.replace(/=/g, '')
		.replace(/\+/g, '-')
		.replace(/\//g, '_');
}

function base64UrlDecode(input: string): string {
	const padded = input.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((input.length + 3) % 4);
	return Buffer.from(padded, 'base64').toString('utf8');
}

export function signJwt<T extends object>(payload: T, secret = AUTH_SECRET, ttlSeconds = 60 * 60 * 12): string {
	const now = Math.floor(Date.now() / 1000);
	const fullPayload = {
		...payload,
		iat: now,
		exp: now + ttlSeconds
	};
	const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
	const body = base64UrlEncode(JSON.stringify(fullPayload));
	const signature = createHmac('sha256', secret).update(`${header}.${body}`).digest();
	return `${header}.${body}.${base64UrlEncode(signature)}`;
}

export function verifyJwt<T extends { exp?: number }>(token: string, secret = AUTH_SECRET): T | null {
	try {
		const parts = token.split('.');
		if (parts.length !== 3) return null;
		const [header, body, sig] = parts;
		const expectedSig = base64UrlEncode(
			createHmac('sha256', secret).update(`${header}.${body}`).digest()
		);
		const sigBuf = Buffer.from(sig);
		const expBuf = Buffer.from(expectedSig);
		if (sigBuf.length !== expBuf.length || !timingSafeEqual(sigBuf, expBuf)) {
			return null;
		}
		const decoded = JSON.parse(base64UrlDecode(body)) as T;
		if (decoded.exp && decoded.exp < Math.floor(Date.now() / 1000)) {
			return null;
		}
		return decoded;
	} catch {
		return null;
	}
}

export function signCustomerPortalToken(customerId: string, orderId: string, jti: string): string {
	const now = Math.floor(Date.now() / 1000);
	const payload: CustomerPortalTokenPayload = {
		jti,
		sub: customerId,
		orderId,
		scope: 'CUSTOMER_PORTAL',
		iat: now,
		exp: now + 60 * 60 * 24 * 30 // 30 days
	};
	return signJwt(payload, CLIENT_SECRET, 60 * 60 * 24 * 30);
}

export function verifyCustomerPortalToken(token: string): CustomerPortalTokenPayload | null {
	const payload = verifyJwt<CustomerPortalTokenPayload>(token, CLIENT_SECRET);
	if (!payload || payload.scope !== 'CUSTOMER_PORTAL') return null;
	return payload;
}

// RFC 6238 TOTP (Base32) for Google Authenticator / 2FA
const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

function decodeBase32(secret: string): Buffer {
	const cleaned = secret.toUpperCase().replace(/[^A-Z2-7]/g, '');
	let bits = 0;
	let value = 0;
	const output: number[] = [];
	for (const char of cleaned) {
		const idx = BASE32_ALPHABET.indexOf(char);
		if (idx === -1) continue;
		value = (value << 5) | idx;
		bits += 5;
		if (bits >= 8) {
			output.push((value >>> (bits - 8)) & 0xff);
			bits -= 8;
		}
	}
	return Buffer.from(output);
}

export function generateTotpCode(base32Secret: string, timeStepOffset = 0): string {
	const key = decodeBase32(base32Secret);
	const counter = Math.floor(Date.now() / 1000 / 30) + timeStepOffset;
	const buffer = Buffer.alloc(8);
	buffer.writeBigUInt64BE(BigInt(counter));
	const hmac = createHmac('sha1', key).update(buffer).digest();
	const offset = hmac[hmac.length - 1] & 0x0f;
	const binary =
		((hmac[offset] & 0x7f) << 24) |
		((hmac[offset + 1] & 0xff) << 16) |
		((hmac[offset + 2] & 0xff) << 8) |
		(hmac[offset + 3] & 0xff);
	return String(binary % 1_000_000).padStart(6, '0');
}

export function verifyTotpCode(base32Secret: string, code: string): boolean {
	const sanitized = code.trim();
	if (!/^\d{6}$/.test(sanitized)) return false;
	for (const offset of [-1, 0, 1]) {
		const expected = generateTotpCode(base32Secret, offset);
		if (timingSafeEqual(Buffer.from(sanitized), Buffer.from(expected))) {
			return true;
		}
	}
	return false;
}
