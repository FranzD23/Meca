import type { CustomerPortalTokenPayload, SessionUser } from '$lib/types';

declare global {
	namespace App {
		interface Locals {
			user: SessionUser | null;
			customerAccess: CustomerPortalTokenPayload | null;
		}
	}
}

export {};
