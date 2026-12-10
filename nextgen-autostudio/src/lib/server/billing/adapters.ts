import { sha256 } from '$lib/server/security/crypto';
import type { TaxRegime } from '$lib/types';

export interface FiscalComputationInput {
	invoiceNumber: string;
	subtotal: number;
	customerTaxId: string;
	countryCode: string;
	previousInvoiceHash?: string;
}

export interface FiscalComputationOutput {
	regime: TaxRegime;
	countryCode: string;
	taxRate: number;
	taxAmount: number;
	total: number;
	fiscalHash: string;
	qrFiscalPayload: string;
	regimeLabel: string;
	complianceTag: string;
}

export interface TaxRegimeAdapter {
	regime: TaxRegime;
	label: string;
	defaultCountry: string;
	taxRate: number;
	compute(input: FiscalComputationInput): FiscalComputationOutput;
}

class VerifactuSpainAdapter implements TaxRegimeAdapter {
	regime: TaxRegime = 'VERIFACTU_ES';
	label = 'España — AEAT Veri*factu (IVA 21%)';
	defaultCountry = 'ES';
	taxRate = 0.21;

	compute(input: FiscalComputationInput): FiscalComputationOutput {
		const taxAmount = Number((input.subtotal * this.taxRate).toFixed(2));
		const total = Number((input.subtotal + taxAmount).toFixed(2));
		const chainSeed = `${input.previousInvoiceHash || 'GENESIS_VF'}|${input.invoiceNumber}|${input.customerTaxId}|${total.toFixed(2)}`;
		const fiscalHash = sha256(chainSeed);
		const dateStr = new Date().toISOString().slice(0, 10);
		const qrFiscalPayload = `https://www2.agenciatributaria.gob.es/wlpl/TIKE-CONT/ValidarQR?nif=B99887766&numserie=${encodeURIComponent(input.invoiceNumber)}&fecha=${dateStr}&importe=${total.toFixed(2)}&huella=${fiscalHash.slice(0, 16)}`;
		return {
			regime: this.regime,
			countryCode: 'ES',
			taxRate: this.taxRate,
			taxAmount,
			total,
			fiscalHash,
			qrFiscalPayload,
			regimeLabel: this.label,
			complianceTag: 'VERI*FACTU RD 1007/2023'
		};
	}
}

class TicketBaiSpainAdapter implements TaxRegimeAdapter {
	regime: TaxRegime = 'TICKETBAI_ES';
	label = 'País Vasco — TicketBAI (IVA 21%)';
	defaultCountry = 'ES';
	taxRate = 0.21;

	compute(input: FiscalComputationInput): FiscalComputationOutput {
		const taxAmount = Number((input.subtotal * this.taxRate).toFixed(2));
		const total = Number((input.subtotal + taxAmount).toFixed(2));
		const fiscalHash = sha256(`TBAI|${input.invoiceNumber}|${total.toFixed(2)}`);
		const tbaiId = `TBAI-B99887766-${new Date().toISOString().slice(2, 10).replace(/-/g, '')}-${fiscalHash.slice(0, 12).toUpperCase()}`;
		return {
			regime: this.regime,
			countryCode: 'ES',
			taxRate: this.taxRate,
			taxAmount,
			total,
			fiscalHash,
			qrFiscalPayload: `https://tbai.egoitza.gipuzkoa.eus/qr/?id=${tbaiId}`,
			regimeLabel: this.label,
			complianceTag: tbaiId
		};
	}
}

class ArcaArgentinaAdapter implements TaxRegimeAdapter {
	regime: TaxRegime = 'ARCA_AR';
	label = 'Argentina — ARCA (ex-AFIP) Factura Electrónica (IVA 21%)';
	defaultCountry = 'AR';
	taxRate = 0.21;

	compute(input: FiscalComputationInput): FiscalComputationOutput {
		const taxAmount = Number((input.subtotal * this.taxRate).toFixed(2));
		const total = Number((input.subtotal + taxAmount).toFixed(2));
		const fiscalHash = sha256(`ARCA|${input.invoiceNumber}|${input.customerTaxId}|${total.toFixed(2)}`);
		const cae = `76${fiscalHash.replace(/[^0-9]/g, '').padEnd(12, '4').slice(0, 12)}`;
		const qrJson = Buffer.from(
			JSON.stringify({
				ver: 1,
				fecha: new Date().toISOString().slice(0, 10),
				cuit: 30714892019,
				ptoVta: 4,
				tipoCmp: 6,
				nroCmp: input.invoiceNumber,
				importe: total,
				moneda: 'ARS',
				ctz: 1,
				codAut: cae
			})
		).toString('base64');
		return {
			regime: this.regime,
			countryCode: 'AR',
			taxRate: this.taxRate,
			taxAmount,
			total,
			fiscalHash,
			qrFiscalPayload: `https://www.afip.gob.ar/fe/qr/?p=${qrJson}`,
			regimeLabel: this.label,
			complianceTag: `CAE ${cae}`
		};
	}
}

class InternationalStandardAdapter implements TaxRegimeAdapter {
	regime: TaxRegime = 'INTL_STANDARD';
	label = 'Internacional — Estándar VAT / Sales Tax (16%)';
	defaultCountry = 'INTL';
	taxRate = 0.16;

	compute(input: FiscalComputationInput): FiscalComputationOutput {
		const taxAmount = Number((input.subtotal * this.taxRate).toFixed(2));
		const total = Number((input.subtotal + taxAmount).toFixed(2));
		const fiscalHash = sha256(`INTL|${input.invoiceNumber}|${total.toFixed(2)}`);
		return {
			regime: this.regime,
			countryCode: input.countryCode || 'INTL',
			taxRate: this.taxRate,
			taxAmount,
			total,
			fiscalHash,
			qrFiscalPayload: `AUTOSTUDIO-INV:${input.invoiceNumber}:HASH:${fiscalHash.slice(0, 16)}`,
			regimeLabel: this.label,
			complianceTag: 'ISO-21378'
		};
	}
}

const ADAPTER_REGISTRY: Record<TaxRegime, TaxRegimeAdapter> = {
	VERIFACTU_ES: new VerifactuSpainAdapter(),
	TICKETBAI_ES: new TicketBaiSpainAdapter(),
	ARCA_AR: new ArcaArgentinaAdapter(),
	INTL_STANDARD: new InternationalStandardAdapter()
};

export function getTaxRegimeAdapter(regime: TaxRegime): TaxRegimeAdapter {
	return ADAPTER_REGISTRY[regime] ?? ADAPTER_REGISTRY.INTL_STANDARD;
}

export function listAvailableTaxRegimes(): Array<{ regime: TaxRegime; label: string; taxRate: number }> {
	return Object.values(ADAPTER_REGISTRY).map((a) => ({
		regime: a.regime,
		label: a.label,
		taxRate: a.taxRate
	}));
}
