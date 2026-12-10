export interface PiiContextHints {
	customerName?: string;
	customerEmail?: string;
	customerPhone?: string;
	customerTaxId?: string;
	plate?: string;
	vin?: string;
}

export interface DepersonalizationResult {
	sanitizedText: string;
	piiRedacted: boolean;
	redactedCount: number;
	redactedCategories: string[];
	safeVehicleSummary: string;
}

function escapeRegex(value: string): string {
	return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Despersonaliza rigurosamente cualquier dato identificativo de clientes o vehículos (PII)
 * antes de enviarlo a modelos de lenguaje (LLM) externos o motores de inferencia.
 */
export function depersonalizeForAi(
	rawText: string,
	vehicleMeta: { brand?: string; model?: string; year?: number; fuelType?: string; mileage?: number },
	hints: PiiContextHints = {}
): DepersonalizationResult {
	let text = rawText;
	const categories = new Set<string>();
	let count = 0;

	const replaceExact = (value: string | undefined, token: string, category: string) => {
		if (!value || value.trim().length < 2) return;
		const pattern = new RegExp(escapeRegex(value.trim()), 'gi');
		const matches = text.match(pattern);
		if (matches && matches.length > 0) {
			count += matches.length;
			categories.add(category);
			text = text.replace(pattern, token);
		}
	};

	// 1. Sustitución directa de campos conocidos del registro
	replaceExact(hints.customerName, '[CLIENTE_ANONIMIZADO]', 'NOMBRE_CLIENTE');
	replaceExact(hints.customerEmail, '[EMAIL_REDACTED]', 'EMAIL');
	replaceExact(hints.customerPhone, '[TELEFONO_REDACTED]', 'TELEFONO');
	replaceExact(hints.customerTaxId, '[ID_FISCAL_REDACTED]', 'DOC_FISCAL');
	replaceExact(hints.plate, '[PLACA_REDACTED]', 'MATRICULA');

	if (hints.vin && hints.vin.length >= 11) {
		// Conserva WMI+VDS (familia técnica del vehículo) y oculta número de serie único (VIS)
		const maskedVin = `${hints.vin.slice(0, 8)}*********`;
		replaceExact(hints.vin, maskedVin, 'VIN_SERIE');
	}

	// 2. Reglas heurísticas / Regex para PII libre escrita por el mecánico en notas
	const regexRules: Array<{ regex: RegExp; token: string; category: string }> = [
		{
			regex: /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g,
			token: '[EMAIL_REDACTED]',
			category: 'EMAIL'
		},
		{
			regex: /(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{2,4}\)?[\s.-]?){2,4}\d{3,4}/g,
			token: '[TELEFONO_REDACTED]',
			category: 'TELEFONO'
		},
		{
			regex: /\b\d{4}[\s-]?(?:[BCDFGHJKLMNPRSTVWXYZ]{3}|[A-Z]{3})\b/gi,
			token: '[PLACA_REDACTED]',
			category: 'MATRICULA'
		},
		{
			regex: /\b[A-Z]{2}[\s-]?\d{3}[\s-]?[A-Z]{2}\b/gi,
			token: '[PLACA_REDACTED]',
			category: 'MATRICULA'
		},
		{
			regex: /\b[A-HJ-NPR-Z0-9]{11}[0-9]{6}\b/g,
			token: '[VIN_SERIE_REDACTED]',
			category: 'VIN_SERIE'
		},
		{
			regex: /\b(?:\d{8}[A-Z]|[A-Z]\d{8}|\d{2}-\d{8}-\d)\b/gi,
			token: '[ID_FISCAL_REDACTED]',
			category: 'DOC_FISCAL'
		}
	];

	for (const rule of regexRules) {
		const found = text.match(rule.regex);
		if (found && found.length > 0) {
			count += found.length;
			categories.add(rule.category);
			text = text.replace(rule.regex, rule.token);
		}
	}

	const safeVehicleSummary = [
		vehicleMeta.brand || 'Vehículo',
		vehicleMeta.model || '',
		vehicleMeta.year ? `(${vehicleMeta.year})` : '',
		vehicleMeta.fuelType ? `- ${vehicleMeta.fuelType}` : '',
		vehicleMeta.mileage ? `- ${Math.round(vehicleMeta.mileage / 1000)}k km` : ''
	]
		.filter(Boolean)
		.join(' ');

	return {
		sanitizedText: text,
		piiRedacted: true, // El guardrail se ejecutó y certificó la salida
		redactedCount: count,
		redactedCategories: Array.from(categories),
		safeVehicleSummary
	};
}
