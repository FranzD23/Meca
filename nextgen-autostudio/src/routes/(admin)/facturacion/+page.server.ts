import { error, fail } from '@sveltejs/kit';
import { getDb, recordAuditLog } from '$lib/server/db';
import { getTaxRegimeAdapter, listAvailableTaxRegimes } from '$lib/server/billing/adapters';
import { generateId } from '$lib/server/security/crypto';
import type { TaxRegime } from '$lib/types';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	const user = locals.user;
	if (!user) throw error(401, 'No autenticado');

	const db = getDb();
	const invoices = db
		.prepare(
			`SELECT inv.*, wo.order_number, v.plate, c.full_name as customer_name, c.tax_id as customer_tax_id
			 FROM invoices inv
			 JOIN work_orders wo ON wo.id = inv.work_order_id
			 JOIN vehicles v ON v.id = wo.vehicle_id
			 JOIN customers c ON c.id = wo.customer_id
			 ORDER BY inv.created_at DESC`
		)
		.all() as Array<Record<string, unknown>>;

	const billableOrders = db
		.prepare(
			`SELECT wo.id, wo.order_number, v.plate, c.full_name as customer_name, c.tax_id as customer_tax_id, c.country_code,
			        COALESCE((SELECT SUM(quantity * unit_price) FROM work_order_items WHERE work_order_id = wo.id AND approval_status = 'APROBADO'), 0) as approved_subtotal
			 FROM work_orders wo
			 JOIN vehicles v ON v.id = wo.vehicle_id
			 JOIN customers c ON c.id = wo.customer_id
			 ORDER BY wo.created_at DESC`
		)
		.all() as Array<Record<string, unknown>>;

	return {
		isReadOnly: user.role === 'GESTOR',
		userRole: user.role,
		regimes: listAvailableTaxRegimes(),
		invoices,
		billableOrders
	};
};

export const actions: Actions = {
	issueInvoice: async ({ request, locals }) => {
		const user = locals.user;
		if (!user || user.role !== 'GERENTE') {
			return fail(403, { message: 'Acceso restringido: el perfil GESTOR es de solo lectura.' });
		}

		const fd = await request.formData();
		const workOrderId = String(fd.get('workOrderId') || '');
		const regime = String(fd.get('regime') || 'VERIFACTU_ES') as TaxRegime;

		const db = getDb();
		const order = db
			.prepare(
				`SELECT wo.id, wo.order_number, c.tax_id, c.country_code,
				        COALESCE((SELECT SUM(quantity * unit_price) FROM work_order_items WHERE work_order_id = wo.id AND approval_status = 'APROBADO'), 0) as subtotal
				 FROM work_orders wo
				 JOIN customers c ON c.id = wo.customer_id
				 WHERE wo.id = ?`
			)
			.get(workOrderId) as
			| { id: string; order_number: string; tax_id: string; country_code: string; subtotal: number }
			| undefined;

		if (!order || order.subtotal <= 0) {
			return fail(400, { message: 'La orden no tiene ítems aprobados para facturar.' });
		}

		const lastInvoice = db
			.prepare('SELECT fiscal_hash FROM invoices ORDER BY rowid DESC LIMIT 1')
			.get() as { fiscal_hash: string } | undefined;

		const adapter = getTaxRegimeAdapter(regime);
		const prefix =
			regime === 'VERIFACTU_ES'
				? 'VF'
				: regime === 'TICKETBAI_ES'
					? 'TBAI'
					: regime === 'ARCA_AR'
						? 'ARCA'
						: 'INTL';
		const invoiceNumber = `${prefix}-${new Date().getFullYear()}-${String(Math.floor(10000 + Math.random() * 89999))}`;

		const fiscal = adapter.compute({
			invoiceNumber,
			subtotal: Number(order.subtotal),
			customerTaxId: order.tax_id,
			countryCode: order.country_code,
			previousInvoiceHash: lastInvoice?.fiscal_hash
		});

		const invId = generateId('inv');
		db.prepare(
			`INSERT INTO invoices
			 (id, work_order_id, invoice_number, regime, country_code, subtotal, tax_rate, tax_amount, total, fiscal_hash, qr_fiscal_payload, status, issued_by)
			 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'EMITIDA', ?)`
		).run(
			invId,
			order.id,
			invoiceNumber,
			fiscal.regime,
			fiscal.countryCode,
			order.subtotal,
			fiscal.taxRate,
			fiscal.taxAmount,
			fiscal.total,
			fiscal.fiscalHash,
			fiscal.qrFiscalPayload,
			user.id
		);

		recordAuditLog({
			actorId: user.id,
			actorRole: user.role,
			action: 'ISSUE_FISCAL_INVOICE',
			entityType: 'invoice',
			entityId: invId,
			newValues: {
				invoiceNumber,
				regime: fiscal.regime,
				total: fiscal.total,
				complianceTag: fiscal.complianceTag
			}
		});

		return {
			issued: true,
			invoiceNumber,
			regimeLabel: fiscal.regimeLabel,
			complianceTag: fiscal.complianceTag
		};
	}
};
