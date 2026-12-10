import { depersonalizeForAi } from '$lib/server/ai/pii-guard';
import type { AutoPilotDraftAction, OrderStatus } from '$lib/types';
import { generateId } from '$lib/server/security/crypto';

/**
 * Parsea comandos naturales de voz o texto del técnico en tarjetas de borrador confirmables.
 * Nunca escribe en base de datos sin confirmación explícita del usuario.
 */
export function parseAutoPilotCommand(
	rawCommand: string,
	workOrderId: string
): { drafts: AutoPilotDraftAction[]; sanitizedInput: string; redactedCount: number } {
	const guard = depersonalizeForAi(rawCommand, {}, {});
	const text = guard.sanitizedText.trim();
	const lower = text.toLowerCase();
	const drafts: AutoPilotDraftAction[] = [];

	// 1. Detectar duración en minutos / horas para mano de obra
	const minMatch = lower.match(/(\d+)\s*(?:min|minutos)/);
	const hourMatch = lower.match(/(\d+(?:[.,]\d+)?)\s*(?:h|hora|horas)/);
	const estimatedMinutes = minMatch
		? Number(minMatch[1])
		: hourMatch
			? Math.round(Number(hourMatch[1].replace(',', '.')) * 60)
			: 45;

	// 2. Detectar solicitud de cambio de estado
	let targetStatus: OrderStatus | null = null;
	if (lower.includes('listo') || lower.includes('entrega') || lower.includes('terminad')) {
		targetStatus = 'LISTO_ENTREGA';
	} else if (lower.includes('en reparaci') || lower.includes('reparando') || lower.includes('iniciar reparaci')) {
		targetStatus = 'EN_REPARACION';
	} else if (lower.includes('diagn')) {
		targetStatus = 'DIAGNOSTICO';
	}

	if (targetStatus) {
		drafts.push({
			id: generateId('draft'),
			actionType: 'UPDATE_STATUS',
			title: `Cambiar estado a ${targetStatus.replace('_', ' ')}`,
			summary: `Actualizar el flujo Kanban de la orden al estado ${targetStatus}.`,
			payload: { workOrderId, status: targetStatus },
			confidence: 0.94
		});
	}

	// 3. Detectar adición de repuesto
	if (
		lower.includes('repuesto') ||
		lower.includes('junta') ||
		lower.includes('pastilla') ||
		lower.includes('filtro') ||
		lower.includes('aceite') ||
		lower.includes('bujía') ||
		lower.includes('bujia') ||
		lower.includes('válvula') ||
		lower.includes('valvula')
	) {
		const partLabel = lower.includes('junta')
			? 'Kit Juntas Metálicas Colector EGR'
			: lower.includes('pastilla')
				? 'Juego Pastillas Cerámicas Brembo Delanteras'
				: lower.includes('filtro')
					? 'Filtro Aceite + Aire + Habitáculo Pack'
					: lower.includes('aceite')
						? 'Aceite Sintético Castrol Edge 5W-30 LL (5L)'
						: 'Repuesto especificado por AutoPilot';

		drafts.push({
			id: generateId('draft'),
			actionType: 'ADD_PART',
			title: `Añadir repuesto: ${partLabel}`,
			summary: 'Se añadirá como ítem pendiente de aprobación del cliente (sin deducir stock hasta aprobar).',
			payload: {
				workOrderId,
				description: partLabel,
				quantity: 1,
				unitPrice: 45
			},
			confidence: 0.89
		});
	}

	// 4. Detectar mano de obra
	if (
		lower.includes('mano de obra') ||
		lower.includes('cambio') ||
		lower.includes('sustitu') ||
		lower.includes('limpieza') ||
		lower.includes('revisi') ||
		minMatch ||
		hourMatch
	) {
		drafts.push({
			id: generateId('draft'),
			actionType: 'ADD_LABOR',
			title: `Añadir mano de obra (${estimatedMinutes} min)`,
			summary: `Descripción propuesta: "${text}"`,
			payload: {
				workOrderId,
				description: text,
				estimatedMinutes,
				unitPrice: Math.round((estimatedMinutes / 60) * 80)
			},
			confidence: 0.91
		});
	}

	// 5. Fallback: nota técnica en bitácora
	if (drafts.length === 0 && text.length > 0) {
		drafts.push({
			id: generateId('draft'),
			actionType: 'ADD_NOTE',
			title: 'Registrar nota técnica en la orden',
			summary: text,
			payload: { workOrderId, note: text },
			confidence: 0.85
		});
	}

	return {
		drafts,
		sanitizedInput: guard.sanitizedText,
		redactedCount: guard.redactedCount
	};
}
