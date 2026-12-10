/**
 * Generador PDF 1.4 puro en TypeScript (cero dependencias nativas) para descarga de facturas en Capa 1 y Capa 3.
 */
function sanitizePdfText(text: string): string {
	return text
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.replace(/[^\x20-\x7E]/g, ' ')
		.replace(/\\/g, '\\\\')
		.replace(/\(/g, '\\(')
		.replace(/\)/g, '\\)');
}

export interface InvoicePdfData {
	invoiceNumber: string;
	orderNumber: string;
	issuedAt: string;
	regime: string;
	customerName: string;
	customerTaxId: string;
	vehicleLabel: string;
	plate: string;
	items: Array<{ description: string; quantity: number; unitPrice: number }>;
	subtotal: number;
	taxRate: number;
	taxAmount: number;
	total: number;
	fiscalHash: string;
}

export function generateInvoicePdfBuffer(data: InvoicePdfData): Buffer {
	const lines: string[] = [];
	let y = 780;

	const pushLine = (text: string, size = 10, bold = false) => {
		const font = bold ? '/F2' : '/F1';
		lines.push(`BT ${font} ${size} Tf 50 ${y} Td (${sanitizePdfText(text)}) Tj ET`);
		y -= size + 6;
	};

	pushLine('NEXTGEN AUTOSTUDIO — FACTURA LEGAL DE SERVICIO', 15, true);
	pushLine(`Factura Nro: ${data.invoiceNumber}   |   Orden: ${data.orderNumber}`, 10, true);
	pushLine(`Regimen Fiscal: ${data.regime}   |   Fecha: ${data.issuedAt.slice(0, 10)}`, 10);
	y -= 8;
	pushLine(`Cliente: ${data.customerName}   (ID Fiscal: ${data.customerTaxId})`, 10);
	pushLine(`Vehiculo: ${data.vehicleLabel}   |   Placa: ${data.plate}`, 10);
	y -= 10;
	pushLine('--------------------------------------------------------------------------', 10);
	pushLine('DETALLE DE SERVICIOS Y REPUESTOS APROBADOS', 11, true);

	for (const item of data.items.slice(0, 18)) {
		const lineTotal = (item.quantity * item.unitPrice).toFixed(2);
		const desc = item.description.slice(0, 48);
		pushLine(`- ${desc}  x${item.quantity}  ->  $${lineTotal}`, 9);
	}

	y -= 8;
	pushLine('--------------------------------------------------------------------------', 10);
	pushLine(`Subtotal: $${data.subtotal.toFixed(2)}`, 10);
	pushLine(`Impuestos (${Math.round(data.taxRate * 100)}%): $${data.taxAmount.toFixed(2)}`, 10);
	pushLine(`TOTAL FACTURADO: $${data.total.toFixed(2)}`, 12, true);
	y -= 10;
	pushLine(`Huella Fiscal SHA-256: ${data.fiscalHash.slice(0, 48)}`, 8);
	pushLine('Documento generado por NextGen AutoStudio Multi-Country Billing Engine', 8);

	const streamContent = lines.join('\n');

	const objects: string[] = [
		'1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj',
		'2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj',
		'3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >> endobj',
		`4 0 obj << /Length ${Buffer.byteLength(streamContent, 'utf8')} >> stream\n${streamContent}\nendstream endobj`,
		'5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj',
		'6 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >> endobj'
	];

	let pdf = '%PDF-1.4\n';
	const offsets: number[] = [0];
	for (const obj of objects) {
		offsets.push(Buffer.byteLength(pdf, 'utf8'));
		pdf += `${obj}\n`;
	}

	const xrefOffset = Buffer.byteLength(pdf, 'utf8');
	pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
	for (let i = 1; i <= objects.length; i++) {
		pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
	}
	pdf += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

	return Buffer.from(pdf, 'utf8');
}
