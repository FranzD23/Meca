import { mkdirSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { generateId, sha256 } from '$lib/server/security/crypto';

const dbPath = resolve(process.cwd(), process.env.DB_PATH || 'data/autostudio.db');
mkdirSync(dirname(dbPath), { recursive: true });

let _db: DatabaseSync | null = null;
let _initialized = false;

export function getDb(): DatabaseSync {
	if (!_db) {
		_db = new DatabaseSync(dbPath);
		const schemaPath = resolve(process.cwd(), 'src/lib/server/db/schema.sql');
		const schemaSql = readFileSync(schemaPath, 'utf8');
		_db.exec(schemaSql);
	}
	return _db;
}

export function markDbInitialized(): boolean {
	if (_initialized) return false;
	_initialized = true;
	return true;
}

export interface AuditEntryInput {
	actorId: string;
	actorRole: string;
	action: string;
	entityType: string;
	entityId: string;
	previousValues?: unknown;
	newValues?: unknown;
}

/**
 * Registra un evento inalterable en audit_logs encadenando SHA-256 con la entrada previa.
 */
export function recordAuditLog(input: AuditEntryInput): void {
	const db = getDb();
	const lastRow = db
		.prepare('SELECT entry_hash FROM audit_logs ORDER BY rowid DESC LIMIT 1')
		.get() as { entry_hash: string } | undefined;

	const prevHash = lastRow?.entry_hash ?? 'GENESIS_BLOCK_NEXTGEN_AUTOSTUDIO';
	const id = generateId('aud');
	const createdAt = new Date().toISOString();
	const prevJson = input.previousValues !== undefined ? JSON.stringify(input.previousValues) : null;
	const newJson = input.newValues !== undefined ? JSON.stringify(input.newValues) : null;

	const entryHash = sha256(
		JSON.stringify({
			id,
			actorId: input.actorId,
			actorRole: input.actorRole,
			action: input.action,
			entityType: input.entityType,
			entityId: input.entityId,
			prevJson,
			newJson,
			prevHash,
			createdAt
		})
	);

	db.prepare(
		`INSERT INTO audit_logs
      (id, actor_id, actor_role, action, entity_type, entity_id, previous_values_json, new_values_json, prev_entry_hash, entry_hash, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
	).run(
		id,
		input.actorId,
		input.actorRole,
		input.action,
		input.entityType,
		input.entityId,
		prevJson,
		newJson,
		prevHash,
		entryHash,
		createdAt
	);
}
