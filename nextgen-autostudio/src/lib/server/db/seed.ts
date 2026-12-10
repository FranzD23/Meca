import { getDb, markDbInitialized, recordAuditLog } from '$lib/server/db';
import {
	generateId,
	hashPassword,
	sha256,
	signCustomerPortalToken
} from '$lib/server/security/crypto';

function svgEvidence(title: string, subtitle: string, accent: string, variant: 'old' | 'new'): string {
	const bg = variant === 'old' ? '#1f1618' : '#0d1f22';
	const badge = variant === 'old' ? 'PIEZA RETIRADA / AVERIA' : 'REPUESTO NUEVO OEM';
	const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400" viewBox="0 0 640 400">
		<rect width="640" height="400" fill="${bg}"/>
		<rect x="20" y="20" width="600" height="360" rx="18" fill="#0f172a" stroke="${accent}" stroke-width="3" stroke-opacity="0.7"/>
		<rect x="44" y="42" width="210" height="32" rx="8" fill="${accent}" fill-opacity="0.18" stroke="${accent}" stroke-width="1.5"/>
		<text x="58" y="63" fill="${accent}" font-family="sans-serif" font-size="13" font-weight="bold">${badge}</text>
		<circle cx="320" cy="195" r="76" fill="#1e293b" stroke="${accent}" stroke-width="6"/>
		<circle cx="320" cy="195" r="38" fill="#020617" stroke="#64748b" stroke-width="4" stroke-dasharray="${variant === 'old' ? '10 8' : 'none'}"/>
		${variant === 'old' ? '<path d="M275 150 L365 240 M365 150 L275 240" stroke="#f43f5e" stroke-width="6" stroke-linecap="round"/>' : '<path d="M292 195 L312 215 L350 175" stroke="#10b981" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none"/>'}
		<text x="320" y="315" text-anchor="middle" fill="#f8fafc" font-family="sans-serif" font-size="22" font-weight="bold">${title}</text>
		<text x="320" y="344" text-anchor="middle" fill="#94a3b8" font-family="sans-serif" font-size="14">${subtitle}</text>
	</svg>`;
	return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function ensureDatabaseSeeded(): void {
	if (!markDbInitialized()) return;
	const db = getDb();

	const existingUsers = db.prepare('SELECT COUNT(*) as count FROM users').get() as { count: number };
	if (existingUsers.count > 0) return;

	const defaultPass = hashPassword('AutoStudio2026!');

	// 1. Usuarios RBAC (GERENTE, RECEPCION, MECANICO, GESTOR)
	const users = [
		{
			id: 'usr_gerente_01',
			email: 'gerente@autostudio.io',
			fullName: 'Alejandro Vega (Gerente)',
			role: 'GERENTE',
			totpSecret: 'JBSWY3DPEHPK3PXP',
			totpEnabled: 1,
			oauthProvider: 'google',
			passkeyId: 'pk_gerente_yubikey_01'
		},
		{
			id: 'usr_recepcion_01',
			email: 'recepcion@autostudio.io',
			fullName: 'Lucía Fernández (Recepción)',
			role: 'RECEPCION',
			totpSecret: null,
			totpEnabled: 0,
			oauthProvider: null,
			passkeyId: null
		},
		{
			id: 'usr_mecanico_01',
			email: 'mecanico@autostudio.io',
			fullName: 'Carlos Méndez (Técnico Master)',
			role: 'MECANICO',
			totpSecret: null,
			totpEnabled: 0,
			oauthProvider: null,
			passkeyId: null
		},
		{
			id: 'usr_mecanico_02',
			email: 'mecanico2@autostudio.io',
			fullName: 'Sofía Navarro (Electromecánica)',
			role: 'MECANICO',
			totpSecret: null,
			totpEnabled: 0,
			oauthProvider: null,
			passkeyId: null
		},
		{
			id: 'usr_gestor_01',
			email: 'gestor@autostudio.io',
			fullName: 'Estudio Fiscal Iberia (Solo Lectura)',
			role: 'GESTOR',
			totpSecret: 'JBSWY3DPEHPK3PXP',
			totpEnabled: 1,
			oauthProvider: 'microsoft',
			passkeyId: null
		}
	];

	const insertUser = db.prepare(
		`INSERT INTO users (id, email, full_name, role, password_hash, totp_secret, totp_enabled, oauth_provider, passkey_id)
		 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
	);
	for (const u of users) {
		insertUser.run(
			u.id,
			u.email,
			u.fullName,
			u.role,
			defaultPass,
			u.totpSecret,
			u.totpEnabled,
			u.oauthProvider,
			u.passkeyId
		);
	}

	// 2. Clientes
	const insertCustomer = db.prepare(
		`INSERT INTO customers (id, full_name, email, phone, tax_id, country_code) VALUES (?, ?, ?, ?, ?, ?)`
	);
	insertCustomer.run('cus_01', 'Martín Echeverría', 'martin.echeverria@correo.es', '+34 612 340 890', '48291034K', 'ES');
	insertCustomer.run('cus_02', 'Valentina Rossi', 'v.rossi@correo.com.ar', '+54 9 11 5542 1900', '27-34918273-4', 'AR');
	insertCustomer.run('cus_03', 'Diego Salazar', 'diego.salazar@empresa.es', '+34 699 102 334', 'B87123456', 'ES');

	// 3. Vehículos
	const insertVehicle = db.prepare(
		`INSERT INTO vehicles (id, customer_id, plate, vin, brand, model, year, color, mileage, next_service_mileage, fuel_type)
		 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
	);
	insertVehicle.run('veh_01', 'cus_01', '4829KLM', 'WVWZZZ1KZBW048291', 'Volkswagen', 'Golf TDI 2.0', 2020, 'Gris Indium', 89450, 90000, 'Diésel');
	insertVehicle.run('veh_02', 'cus_02', 'AF492XP', '1HGBH41JXMN109186', 'Honda', 'Civic Touring 1.5T', 2022, 'Azul Cósmico', 41200, 45000, 'Gasolina');
	insertVehicle.run('veh_03', 'cus_03', '7710MXR', 'WBA8E9C55GK641209', 'BMW', '320d xDrive', 2021, 'Negro Zafiro', 104800, 105000, 'Diésel');

	// 4. Inventario / Stock
	const insertInventory = db.prepare(
		`INSERT INTO inventory_items (id, sku, name, category, stock_qty, min_reorder_qty, unit_cost, unit_price, location)
		 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
	);
	insertInventory.run('inv_01', 'OEM-EGR-20TDI', 'Válvula EGR Completa Pierburg 2.0 TDI', 'Emisiones', 4, 2, 145.0, 265.0, 'Estante A-12');
	insertInventory.run('inv_02', 'OEM-JNT-EGR01', 'Kit Juntas Metálicas Colector EGR', 'Sellado', 2, 4, 12.5, 29.0, 'Cajón A-04'); // Low stock alert!
	insertInventory.run('inv_03', 'BRK-BREM-312', 'Juego Pastillas Cerámicas Brembo Delanteras', 'Frenos', 9, 3, 48.0, 98.0, 'Estante B-02');
	insertInventory.run('inv_04', 'OIL-CAST-5W30', 'Aceite Sintético Castrol Edge 5W-30 LL (5L)', 'Lubricantes', 14, 5, 34.0, 68.0, 'Zona Fluidos');
	insertInventory.run('inv_05', 'FLT-MANN-719', 'Filtro Aceite + Aire + Habitáculo Pack', 'Mantenimiento', 1, 3, 28.0, 62.0, 'Estante C-08'); // Low stock alert!
	insertInventory.run('inv_06', 'IGN-BOSCH-IR4', 'Bujías Iridium Bosch (Set x4)', 'Encendido', 6, 3, 36.0, 76.0, 'Estante D-01');

	// 5. Órdenes de Trabajo (4 estados Kanban)
	const now = Date.now();
	const hoursAgo = (h: number) => new Date(now - h * 3600 * 1000).toISOString();

	const insertOrder = db.prepare(
		`INSERT INTO work_orders
		 (id, order_number, vehicle_id, customer_id, assigned_mechanic_id, created_by, status, priority, intake_notes, fuel_level, mileage_at_intake, damage_markers_json, created_at, updated_at)
		 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
	);

	insertOrder.run(
		'wo_01',
		'OT-2026-0142',
		'veh_01',
		'cus_01',
		'usr_mecanico_01',
		'usr_recepcion_01',
		'EN_REPARACION',
		'URGENTE',
		'Testigo Check Engine encendido. Código OBD P0401 detectado en pre-escaneo, pérdida leve de potencia en bajas RPM.',
		65,
		89450,
		JSON.stringify([
			{ id: 'dmg_1', x: 18, y: 28, zone: 'Paragolpes Delantero Izq.', severity: 'LEVE', note: 'Roce superficial previo' },
			{ id: 'dmg_2', x: 76, y: 74, zone: 'Puerta Trasera Der.', severity: 'LEVE', note: 'Micro abolladura de parking' }
		]),
		hoursAgo(6),
		hoursAgo(1)
	);

	insertOrder.run(
		'wo_02',
		'OT-2026-0143',
		'veh_02',
		'cus_02',
		'usr_mecanico_01',
		'usr_recepcion_01',
		'DIAGNOSTICO',
		'NORMAL',
		'Vibración al frenar sobre 90 km/h y mantenimiento preventivo de 40.000 km.',
		45,
		41200,
		JSON.stringify([
			{ id: 'dmg_3', x: 50, y: 15, zone: 'Capó', severity: 'LEVE', note: 'Picadura leve de grava' }
		]),
		hoursAgo(3),
		hoursAgo(2)
	);

	insertOrder.run(
		'wo_03',
		'OT-2026-0144',
		'veh_03',
		'cus_03',
		'usr_mecanico_02',
		'usr_recepcion_01',
		'LISTO_ENTREGA',
		'VIP',
		'Servicio completo 105.000 km + cambio de aceite Castrol 5W-30 y revisión de freno regenerativo.',
		85,
		104800,
		'[]',
		hoursAgo(28),
		hoursAgo(1)
	);

	insertOrder.run(
		'wo_04',
		'OT-2026-0145',
		'veh_01',
		'cus_01',
		null,
		'usr_recepcion_01',
		'RECEPCION',
		'NORMAL',
		'Revisión estacional neumáticos y alineación previa a viaje largo.',
		80,
		89510,
		'[]',
		hoursAgo(0.5),
		hoursAgo(0.5)
	);

	// 6. Ítems de Mano de Obra y Repuestos
	const insertItem = db.prepare(
		`INSERT INTO work_order_items
		 (id, work_order_id, item_type, inventory_item_id, description, quantity, unit_cost, unit_price, estimated_minutes, approval_status, approved_at, stock_deducted, created_by)
		 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
	);

	// OT-2026-0142 (wo_01) — Mix de aprobados y pendientes para 1-clic del cliente!
	insertItem.run('woi_01', 'wo_01', 'MANO_OBRA', null, 'Diagnóstico electrónico OBD-II + prueba de estanqueidad circuito EGR', 1, 0, 55.0, 45, 'APROBADO', hoursAgo(4), 0, 'usr_mecanico_01');
	insertItem.run('woi_02', 'wo_01', 'REPUESTO', 'inv_01', 'Válvula EGR Completa Pierburg 2.0 TDI', 1, 145.0, 265.0, 0, 'APROBADO', hoursAgo(4), 1, 'usr_mecanico_01');
	insertItem.run('woi_03', 'wo_01', 'MANO_OBRA', null, 'Sustitución válvula EGR y limpieza de conducto de admisión', 1, 0, 120.0, 90, 'PENDIENTE', null, 0, 'usr_mecanico_01');
	insertItem.run('woi_04', 'wo_01', 'REPUESTO', 'inv_02', 'Kit Juntas Metálicas Colector EGR', 1, 12.5, 29.0, 0, 'PENDIENTE', null, 0, 'usr_mecanico_01');

	// OT-2026-0143 (wo_02)
	insertItem.run('woi_05', 'wo_02', 'REPUESTO', 'inv_03', 'Juego Pastillas Cerámicas Brembo Delanteras', 1, 48.0, 98.0, 0, 'PENDIENTE', null, 0, 'usr_mecanico_01');
	insertItem.run('woi_06', 'wo_02', 'MANO_OBRA', null, 'Rectificado preventivo discos + montaje pastillas delanteras', 1, 0, 85.0, 60, 'PENDIENTE', null, 0, 'usr_mecanico_01');

	// OT-2026-0144 (wo_03) — Listo para entrega & facturado
	insertItem.run('woi_07', 'wo_03', 'REPUESTO', 'inv_04', 'Aceite Sintético Castrol Edge 5W-30 LL (5L)', 1, 34.0, 68.0, 0, 'APROBADO', hoursAgo(20), 1, 'usr_mecanico_02');
	insertItem.run('woi_08', 'wo_03', 'REPUESTO', 'inv_05', 'Filtro Aceite + Aire + Habitáculo Pack', 1, 28.0, 62.0, 0, 'APROBADO', hoursAgo(20), 1, 'usr_mecanico_02');
	insertItem.run('woi_09', 'wo_03', 'MANO_OBRA', null, 'Mantenimiento Integral 105k km + Reset CBS BMW', 1, 0, 110.0, 75, 'APROBADO', hoursAgo(20), 0, 'usr_mecanico_02');

	// 7. Evidencias Multimedia (Comparativa Pieza Vieja vs Repuesto Nuevo)
	const insertEvidence = db.prepare(
		`INSERT INTO media_evidences (id, work_order_id, evidence_type, pair_group_id, caption, file_url, mime_type, uploaded_by)
		 VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
	);
	insertEvidence.run(
		'ev_01',
		'wo_01',
		'PIEZA_VIEJA',
		'pair_egr',
		'Válvula EGR obstruida por carbonilla (P0401)',
		svgEvidence('Válvula EGR Obstruida', 'Acumulación severa de carbonilla en mariposa', '#f43f5e', 'old'),
		'image/svg+xml',
		'usr_mecanico_01'
	);
	insertEvidence.run(
		'ev_02',
		'wo_01',
		'REPUESTO_NUEVO',
		'pair_egr',
		'Válvula EGR Pierburg OEM lista para montaje',
		svgEvidence('Válvula EGR Pierburg OEM', 'Repuesto nuevo sellado con garantía 24 meses', '#10b981', 'new'),
		'image/svg+xml',
		'usr_mecanico_01'
	);
	insertEvidence.run(
		'ev_03',
		'wo_03',
		'PIEZA_VIEJA',
		'pair_filtro',
		'Filtro de aire saturado a los 104.800 km',
		svgEvidence('Filtro Saturado 104k km', 'Restricción de flujo de admisión detectada', '#f59e0b', 'old'),
		'image/svg+xml',
		'usr_mecanico_02'
	);
	insertEvidence.run(
		'ev_04',
		'wo_03',
		'REPUESTO_NUEVO',
		'pair_filtro',
		'Pack de filtros Mann-Filter instalados',
		svgEvidence('Pack Filtros Mann OEM', 'Flujo óptimo restablecido y sellado', '#06b6d4', 'new'),
		'image/svg+xml',
		'usr_mecanico_02'
	);

	// 8. Customer Tokens (Acceso sin contraseña vía QR / WhatsApp)
	const jti1 = 'jti_demo_wo01_cliente';
	const jwt1 = signCustomerPortalToken('cus_01', 'wo_01', jti1);
	const jti3 = 'jti_demo_wo03_cliente';
	const jwt3 = signCustomerPortalToken('cus_03', 'wo_03', jti3);

	const insertCustomerToken = db.prepare(
		`INSERT INTO customer_tokens (id, token_hash, jwt_jti, work_order_id, customer_id, expires_at)
		 VALUES (?, ?, ?, ?, ?, ?)`
	);
	const exp30d = new Date(now + 30 * 24 * 3600 * 1000).toISOString();
	insertCustomerToken.run('ctok_01', sha256(jwt1), jti1, 'wo_01', 'cus_01', exp30d);
	insertCustomerToken.run('ctok_03', sha256(jwt3), jti3, 'wo_03', 'cus_03', exp30d);

	// 9. Fichajes de tiempo técnico
	db.prepare(
		`INSERT INTO time_logs (id, work_order_id, mechanic_id, started_at, ended_at, duration_seconds, notes)
		 VALUES (?, ?, ?, ?, ?, ?, ?)`
	).run('tl_01', 'wo_01', 'usr_mecanico_01', hoursAgo(4), hoursAgo(3), 2700, 'Desmontaje colector y verificación código P0401');
	db.prepare(
		`INSERT INTO time_logs (id, work_order_id, mechanic_id, started_at, ended_at, duration_seconds, notes)
		 VALUES (?, ?, ?, ?, ?, ?, ?)`
	).run('tl_02', 'wo_03', 'usr_mecanico_02', hoursAgo(18), hoursAgo(16.5), 4500, 'Mantenimiento completo 105k km y prueba en ruta');

	// 10. Factura legal emitida (Veri*factu España para wo_03 + factura previa para wo_01 historial)
	const invHash1 = sha256('FAC-ES-2026-0088|240.00|VERIFACTU_ES');
	db.prepare(
		`INSERT INTO invoices (id, work_order_id, invoice_number, regime, country_code, subtotal, tax_rate, tax_amount, total, fiscal_hash, qr_fiscal_payload, status, issued_by)
		 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
	).run(
		'inv_doc_01',
		'wo_03',
		'VF-2026-00088',
		'VERIFACTU_ES',
		'ES',
		240.0,
		0.21,
		50.4,
		290.4,
		invHash1,
		`https://www2.agenciatributaria.gob.es/wlpl/TIKE-CONT/ValidarQR?nif=B99887766&numserie=VF-2026-00088&fecha=2026-12-10&importe=290.40&huella=${invHash1.slice(0, 16)}`,
		'EMITIDA',
		'usr_gerente_01'
	);

	// 11. Audit Log inicial inalterable
	recordAuditLog({
		actorId: 'usr_recepcion_01',
		actorRole: 'RECEPCION',
		action: 'CREATE_WORK_ORDER',
		entityType: 'work_order',
		entityId: 'wo_01',
		newValues: { orderNumber: 'OT-2026-0142', status: 'RECEPCION', plate: '4829KLM' }
	});
	recordAuditLog({
		actorId: 'usr_mecanico_01',
		actorRole: 'MECANICO',
		action: 'ADD_DIAGNOSTIC_ITEMS',
		entityType: 'work_order_item',
		entityId: 'wo_01',
		newValues: { obd: 'P0401', itemsAdded: 4 }
	});
	recordAuditLog({
		actorId: 'usr_gerente_01',
		actorRole: 'GERENTE',
		action: 'ISSUE_FISCAL_INVOICE',
		entityType: 'invoice',
		entityId: 'inv_doc_01',
		newValues: { invoiceNumber: 'VF-2026-00088', regime: 'VERIFACTU_ES', total: 290.4 }
	});
}

/**
 * Helper para obtener un token activo de demostración para los enlaces directos de la portada.
 */
export function getDemoCustomerTokens(): Array<{ orderNumber: string; plate: string; customerName: string; status: string; token: string }> {
	ensureDatabaseSeeded();
	const db = getDb();
	const rows = db
		.prepare(
			`SELECT ct.jwt_jti, ct.customer_id, ct.work_order_id, wo.order_number, wo.status, v.plate, c.full_name
			 FROM customer_tokens ct
			 JOIN work_orders wo ON wo.id = ct.work_order_id
			 JOIN vehicles v ON v.id = wo.vehicle_id
			 JOIN customers c ON c.id = ct.customer_id
			 WHERE ct.revoked_at IS NULL
			 ORDER BY ct.created_at DESC`
		)
		.all() as Array<{
		jwt_jti: string;
		customer_id: string;
		work_order_id: string;
		order_number: string;
		status: string;
		plate: string;
		full_name: string;
	}>;

	return rows.map((r) => ({
		orderNumber: r.order_number,
		plate: r.plate,
		customerName: r.full_name,
		status: r.status,
		token: signCustomerPortalToken(r.customer_id, r.work_order_id, r.jwt_jti)
	}));
}
