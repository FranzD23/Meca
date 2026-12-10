import { depersonalizeForAi, type PiiContextHints } from '$lib/server/ai/pii-guard';
import type { DiagnosticResponse } from '$lib/types';

interface ObdKnowledgeEntry {
	code: string;
	summary: string;
	probableCauses: DiagnosticResponse['probableCauses'];
	guidedTests: string[];
	suggestedLabor: DiagnosticResponse['suggestedLabor'];
	suggestedParts: DiagnosticResponse['suggestedParts'];
}

const OBD_KNOWLEDGE_BASE: Record<string, ObdKnowledgeEntry> = {
	P0401: {
		code: 'P0401',
		summary: 'Flujo insuficiente detectado en el sistema de Recirculación de Gases de Escape (EGR).',
		probableCauses: [
			{
				title: 'Válvula EGR obstruida o agarrotada por carbonilla',
				probability: 'ALTA',
				explanation:
					'En motores diésel e inyección directa con >75.000 km la acumulación de hollín impide la apertura completa del vástago.'
			},
			{
				title: 'Conducto de admisión / enfriador EGR colmatado',
				probability: 'MEDIA',
				explanation:
					'El paso restringido en el colector reduce el diferencial de presión medido por el sensor MAP/DPFE.'
			},
			{
				title: 'Fallo en sensor de presión diferencial (DPFE) o vacío',
				probability: 'BAJA',
				explanation: 'Lectura errónea de caudal real aunque la válvula accione mecánicamente.'
			}
		],
		guidedTests: [
			'1. Comprobar actuación de la válvula EGR con escáner bidireccional (0% → 100%) verificando variación de masa de aire MAF.',
			'2. Inspeccionar vacío en membrana o resistencia de bobinado del solenoide EGR (valor nominal 10-16 Ω según fabricante).',
			'3. Desmontar tubo de recirculación y verificar obstrucción por carbonilla en el cuerpo de mariposa.'
		],
		suggestedLabor: [
			{
				description: 'Desmontaje, limpieza ultrasónica o sustitución de válvula EGR + adaptación ECU',
				estimatedMinutes: 90,
				suggestedPrice: 120
			},
			{
				description: 'Descarbonización de colector de admisión y prueba dinámica en ruta',
				estimatedMinutes: 60,
				suggestedPrice: 80
			}
		],
		suggestedParts: [
			{
				skuHint: 'OEM-EGR-20TDI',
				description: 'Válvula EGR Completa Pierburg 2.0 TDI',
				quantity: 1,
				suggestedPrice: 265
			},
			{
				skuHint: 'OEM-JNT-EGR01',
				description: 'Kit Juntas Metálicas Colector EGR',
				quantity: 1,
				suggestedPrice: 29
			}
		]
	},
	P0300: {
		code: 'P0300',
		summary: 'Fallo de encendido múltiple o aleatorio detectado en cilindros (Misfire).',
		probableCauses: [
			{
				title: 'Desgaste de bujías o bobinas de encendido degradadas',
				probability: 'ALTA',
				explanation: 'Separación excesiva de electrodos o fuga dieléctrica bajo carga.'
			},
			{
				title: 'Fuga de vacío en admisión o inyectores sucios',
				probability: 'MEDIA',
				explanation: 'Mezcla pobre intermitente provoca combustión incompleta en ralentí.'
			}
		],
		guidedTests: [
			'1. Leer contadores de misfire por cilindro en tiempo real (Mode $06).',
			'2. Permutar bobina del cilindro con mayor conteo hacia otro cilindro y verificar si el fallo migra.',
			'3. Realizar prueba de humo en admisión y comprobar presión de riel de combustible.'
		],
		suggestedLabor: [
			{
				description: 'Prueba de encendido con osciloscopio + sustitución juego de bujías',
				estimatedMinutes: 50,
				suggestedPrice: 70
			}
		],
		suggestedParts: [
			{
				skuHint: 'IGN-BOSCH-IR4',
				description: 'Bujías Iridium Bosch (Set x4)',
				quantity: 1,
				suggestedPrice: 76
			}
		]
	},
	P0171: {
		code: 'P0171',
		summary: 'Sistema demasiado pobre en Banco 1 (exceso de aire no medido o falta de combustible).',
		probableCauses: [
			{
				title: 'Toma de aire parásita posterior al sensor MAF',
				probability: 'ALTA',
				explanation: 'Manguito fisurado o válvula PCV abierta eleva los ajustes de combustible a largo plazo (LTFT > +18%).'
			},
			{
				title: 'Sensor MAF contaminado o bomba de baja presión fatigada',
				probability: 'MEDIA',
				explanation: 'Subestimación de masa de aire entrante en ralentí.'
			}
		],
		guidedTests: [
			'1. Monitorear STFT y LTFT a ralentí vs 2.500 RPM.',
			'2. Aplicar máquina de humo en circuito de admisión y PCV.',
			'3. Verificar caudalímetro MAF (g/s nominales en ralentí ≈ cilindrada en litros).'
		],
		suggestedLabor: [
			{
				description: 'Prueba de estanqueidad con máquina de humo + limpieza/calibración MAF',
				estimatedMinutes: 45,
				suggestedPrice: 65
			}
		],
		suggestedParts: []
	}
};

export async function runDiagnosticInference(params: {
	obdCode: string;
	symptoms: string;
	vehicleMeta: { brand?: string; model?: string; year?: number; fuelType?: string; mileage?: number };
	piiHints: PiiContextHints;
}): Promise<DiagnosticResponse> {
	// PASO CRÍTICO DE SEGURIDAD: Despersonalizar PII antes de cualquier procesamiento/LLM
	const guard = depersonalizeForAi(
		`OBD: ${params.obdCode} | Síntomas: ${params.symptoms}`,
		params.vehicleMeta,
		params.piiHints
	);

	const normalizedCode = params.obdCode.trim().toUpperCase();
	const matched = OBD_KNOWLEDGE_BASE[normalizedCode];

	// Opcional: si hay LLM_API_KEY configurada, se enviaría ÚNICAMENTE `guard.sanitizedText` + `guard.safeVehicleSummary`
	if (process.env.LLM_API_KEY && process.env.LLM_ENDPOINT) {
		try {
			const res = await fetch(process.env.LLM_ENDPOINT, {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
					Authorization: `Bearer ${process.env.LLM_API_KEY}`
				},
				body: JSON.stringify({
					vehicle: guard.safeVehicleSummary,
					prompt: guard.sanitizedText
				})
			});
			if (res.ok) {
				const external = (await res.json()) as Partial<DiagnosticResponse>;
				if (external.summary && external.probableCauses) {
					return {
						obdCode: normalizedCode || 'SÍNTOMA',
						summary: external.summary,
						probableCauses: external.probableCauses,
						guidedTests: external.guidedTests || [],
						suggestedLabor: external.suggestedLabor || [],
						suggestedParts: external.suggestedParts || [],
						privacyGuard: {
							piiRedacted: guard.piiRedacted,
							redactedCount: guard.redactedCount,
							redactedCategories: guard.redactedCategories,
							sanitizedPromptPreview: `${guard.safeVehicleSummary} | ${guard.sanitizedText}`
						}
					};
				}
			}
		} catch {
			// Fallback seguro al motor local determinístico
		}
	}

	if (matched) {
		return {
			obdCode: matched.code,
			summary: `${matched.summary} (${guard.safeVehicleSummary})`,
			probableCauses: matched.probableCauses,
			guidedTests: matched.guidedTests,
			suggestedLabor: matched.suggestedLabor,
			suggestedParts: matched.suggestedParts,
			privacyGuard: {
				piiRedacted: guard.piiRedacted,
				redactedCount: guard.redactedCount,
				redactedCategories: guard.redactedCategories,
				sanitizedPromptPreview: `${guard.safeVehicleSummary} | ${guard.sanitizedText}`
			}
		};
	}

	// Inferencia heurística por síntomas cuando el código OBD es distinto o viene vacío
	const lower = guard.sanitizedText.toLowerCase();
	const isBrake = lower.includes('freno') || lower.includes('vibraci') || lower.includes('pastilla');
	const isBattery = lower.includes('bater') || lower.includes('arranque') || lower.includes('alternador');

	return {
		obdCode: normalizedCode || 'ANALISIS_SINTOMA',
		summary: isBrake
			? `Evaluación de sistema de frenado y tren delantero para ${guard.safeVehicleSummary}.`
			: isBattery
				? `Diagnóstico de sistema de carga, batería y gestión energética para ${guard.safeVehicleSummary}.`
				: `Pre-diagnóstico asistido por síntomas para ${guard.safeVehicleSummary}.`,
		probableCauses: isBrake
			? [
				{
					title: 'Alabeo de discos delanteros o cristalización de pastillas',
					probability: 'ALTA',
					explanation: 'Genera pulsación en pedal y vibración al frenar a media/alta velocidad.'
				},
				{
					title: 'Holgura en silentblocks de brazo de suspensión',
					probability: 'MEDIA',
					explanation: 'Amplifica la oscilación longitudinal durante la deceleración.'
				}
			]
			: [
				{
					title: 'Desviación en actuador o sensor del subsistema reportado',
					probability: 'ALTA',
					explanation: 'Requiere lectura de datos congelados (Freeze Frame) y comprobación eléctrica.'
				}
			],
		guidedTests: isBrake
			? [
				'1. Medir alabeo axial de discos con reloj comparador (tolerancia máx. 0.05 mm).',
				'2. Comprobar espesor mínimo de disco y estado de guías de pinza.'
			]
			: [
				'1. Capturar Freeze Frame completo y revisar tensión de batería bajo carga.',
				'2. Verificar boletines técnicos (TSB) del fabricante para la motorización.'
			],
		suggestedLabor: [
			{
				description: isBrake
					? 'Inspección sistema de frenos, medición con reloj comparador y sustitución de pastillas'
					: `Diagnóstico avanzado ${normalizedCode || 'por síntoma'} con osciloscopio`,
				estimatedMinutes: 60,
				suggestedPrice: 85
			}
		],
		suggestedParts: isBrake
			? [
				{
					skuHint: 'BRK-BREM-312',
					description: 'Juego Pastillas Cerámicas Brembo Delanteras',
					quantity: 1,
					suggestedPrice: 98
				}
			]
			: [],
		privacyGuard: {
			piiRedacted: guard.piiRedacted,
			redactedCount: guard.redactedCount,
			redactedCategories: guard.redactedCategories,
			sanitizedPromptPreview: `${guard.safeVehicleSummary} | ${guard.sanitizedText}`
		}
	};
}
