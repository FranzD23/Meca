import { error, json } from '@sveltejs/kit';
import { getDb, recordAuditLog } from '$lib/server/db';
import { generateId, sha256, signCustomerPortalToken } from '$lib/server/security/crypto';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ locals, url }) => {
	const user = locals.user;
	if (!user || (user.role !== 'GERENTE' && user.role !== 'RECEPCION')) {
		throw error(403, 'Acceso restringido a Recepción o Gerencia.');
	}

	const q = (url.searchParams.get('q') || '').trim().toUpperCase();
	if (!q) return json({ found: false });

	const db = getDb();
	const vehicle = db
		.prepare(
			`SELECT v.*, c.full_name as customer_name, c.email as customer_email, c.phone as customer_phone, c.tax_id as customer_tax_id
			 FROM vehicles v
			 JOIN customers c ON c.id = v.customer_id
			 WHERE upper(v.plate) = ? OR upper(v.vin) = ?
			 LIMIT 1`
		)
		.get(q, q) as Record<string, unknown> | undefined;

	if (!vehicle) return json({ found: false });

	const history = db
		.prepare(
			`SELECT id, order_number, status, mileage_at_intake, intake_notes, created_at
			 FROM work_orders
			 WHERE vehicle_id = ?
			 ORDER BY created_at DESC
			 LIMIT 5`
		)
		.all(vehicle.id as string);

	return json({ found: true, vehicle, history });
};

export const POST: RequestHandler = async ({ locals, request }) => {
	const user = locals.user;
	if (!user || (user.role !== 'GERENTE' && user.role !== 'RECEPCION')) {
		throw error(403, 'Acceso restringido a Recepción o Gerencia.');
	}

	const body = (await request.json()) as {
		plate: string;
		vin: string;
		brand: string;
		model: string;
		year: number;
		customerName: string;
		customerPhone: string;
		customerEmail: string;
		customerTaxId: string;
		mileage: number;
		fuelLevel: number;
		intakeNotes: string;
		assignedMechanicId?: string;
		damageMarkers?: unknown[];
		signatureDataUrl?: string;
		evidenceDataUrl?: string;
	};

	const plate = (body.plate || '').trim().toUpperCase();
	const vin = (body.vin || '').trim().toUpperCase();
	if (!plate || !vin) {
		return json({ message: 'Placa y VIN son obligatorios.' }, { status: 400 });
	}

	const db = getDb();
	let vehicle = db
		.prepare('SELECT id, customer_id FROM vehicles WHERE upper(plate) = ? OR upper(vin) = ?')
		.get(plate, vin) as { id: string; customer_id: string } | undefined;

	let customerId = vehicle?.customer_id;

	if (!customerId) {
		customerId = generateId('cus');
		db.prepare(
			`INSERT INTO customers (id, full_name, email, phone, tax_id, country_code)
			 VALUES (?, ?, ?, ?, ?, 'ES')`
		).run(
			customerId,
			body.customerName || 'Cliente Nuevo',
			body.customerEmail || 'cliente@autostudio.io',
			body.customerPhone || '+34 600 000 000',
			body.customerTaxId || 'PENDIENTE'
		);
	}

	if (!vehicle) {
		const vehId = generateId('veh');
		db.prepare(
			`INSERT INTO vehicles (id, customer_id, plate, vin, brand, model, year, mileage, next_service_mileage)
			 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
		).run(
			vehId,
			customerId,
			plate,
			vin,
			body.brand || 'Genérico',
			body.model || 'Modelo',
			Number(body.year || 2022),
			Number(body.mileage || 0),
			Number(body.mileage || 0) + 15000
		);
		vehicle = { id: vehId, customer_id: customerId };
	} else {
		db.prepare('UPDATE vehicles SET mileage = ? WHERE id = ?').run(Number(body.mileage || 0), vehicle.id);
	}

	const orderId = generateId('wo');
	const orderNumber = `OT-${new Date().getFullYear()}-${String(Math.floor(1000 + Math.random() * 9000))}`;

	db.prepare(
		`INSERT INTO work_orders
		 (id, order_number, vehicle_id, customer_id, assigned_mechanic_id, created_by, status, priority, intake_notes, fuel_level, mileage_at_intake, damage_markers_json, signature_data_url)
		 VALUES (?, ?, ?, ?, ?, ?, 'RECEPCION', 'NORMAL', ?, ?, ?, ?, ?)`
	).run(
		orderId,
		orderNumber,
		vehicle.id,
		customerId,
		body.assignedMechanicId || null,
		user.id,
		body.intakeNotes || '',
		Number(body.fuelLevel ?? 50),
		Number(body.mileage || 0),
		JSON.stringify(body.damageMarkers || []),
		body.signatureDataUrl || null
	);

	if (body.evidenceDataUrl) {
		db.prepare(
			`INSERT INTO media_evidences (id, work_order_id, evidence_type, caption, file_url, mime_type, uploaded_by)
			 VALUES (?, ?, 'INGRESO', ?, ?, 'image/png', ?)`
		).run(generateId('ev'), orderId, 'Foto de ingreso en patio', body.evidenceDataUrl, user.id);
	}

	const jti = generateId('jti');
	const portalToken = signCustomerPortalToken(customerId, orderId, jti);
	db.prepare(
		`INSERT INTO customer_tokens (id, token_hash, jwt_jti, work_order_id, customer_id, expires_at)
		 VALUES (?, ?, ?, ?, ?, ?)`
	).run(
		generateId('ctok'),
		sha256(portalToken),
		jti,
		orderId,
		customerId,
		new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString()
	);

	recordAuditLog({
		actorId: user.id,
		actorRole: user.role,
		action: 'CREATE_WORK_ORDER_INTAKE',
		entityType: 'work_order',
		entityId: orderId,
		newValues: { orderNumber, plate, vin }
	});

	return json({
		success: true,
		orderId,
		orderNumber,
		portalPath: `/reparacion/${portalToken}`
	});
};
