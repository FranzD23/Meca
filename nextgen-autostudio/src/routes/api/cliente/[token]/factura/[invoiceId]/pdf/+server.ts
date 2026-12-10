import { error } from '@sveltejs/kit';
import { getDb } from '$lib/server/db';
import { generateInvoicePdfBuffer } from '$lib/server/pdf/invoice-pdf';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ locals, params }) => {
	const access = locals.customerAccess;
	if (!access) {
		throw error(401, 'Token de acceso de cliente inválido.');
	}

	const db = getDb();
	const invoice = db
		.prepare(
			`SELECT inv.*, wo.order_number, v.brand, v.model, v.year, v.plate,
			        c.full_name as customer_name, c.tax_id as customer_tax_id
			 FROM invoices inv
			 JOIN work_orders wo ON wo.id = inv.work_order_id
			 JOIN vehicles v ON v.id = wo.vehicle_id
			 JOIN customers c ON c.id = wo.customer_id
			 WHERE inv.id = ? AND wo.id = ? AND wo.customer_id = ?`
		)
		.get(params.invoiceId, access.orderId, access.sub) as Record<string, unknown> | undefined;

	if (!invoice) {
		throw error(404, 'Factura no encontrada.');
	}

	const items = db
		.prepare(
			`SELECT description, quantity, unit_price
			 FROM work_order_items
			 WHERE work_order_id = ? AND approval_status = 'APROBADO'`
		)
		.all(access.orderId) as Array<{ description: string; quantity: number; unit_price: number }>;

	const pdfBuffer = generateInvoicePdfBuffer({
		invoiceNumber: String(invoice.invoice_number),
		orderNumber: String(invoice.order_number),
		issuedAt: String(invoice.created_at),
		regime: String(invoice.regime),
		customerName: String(invoice.customer_name),
		customerTaxId: String(invoice.customer_tax_id),
		vehicleLabel: `${invoice.brand} ${invoice.model} (${invoice.year})`,
		plate: String(invoice.plate),
		items: items.map((i) => ({
			description: i.description,
			quantity: Number(i.quantity),
			unitPrice: Number(i.unit_price)
		})),
		subtotal: Number(invoice.subtotal),
		taxRate: Number(invoice.tax_rate),
		taxAmount: Number(invoice.tax_amount),
		total: Number(invoice.total),
		fiscalHash: String(invoice.fiscal_hash)
	});

	return new Response(new Uint8Array(pdfBuffer), {
		headers: {
			'Content-Type': 'application/pdf',
			'Content-Disposition': `attachment; filename="${invoice.invoice_number}.pdf"`,
			'Cache-Control': 'no-store'
		}
	});
};
