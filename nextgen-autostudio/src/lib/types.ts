export type UserRole = 'GERENTE' | 'RECEPCION' | 'MECANICO' | 'GESTOR';

export type OrderStatus = 'RECEPCION' | 'DIAGNOSTICO' | 'EN_REPARACION' | 'LISTO_ENTREGA';

export type OrderItemType = 'MANO_OBRA' | 'REPUESTO';

export type ApprovalStatus = 'PENDIENTE' | 'APROBADO' | 'RECHAZADO';

export type EvidenceType = 'INGRESO' | 'PIEZA_VIEJA' | 'REPUESTO_NUEVO' | 'DIAGNOSTICO';

export type TaxRegime = 'VERIFACTU_ES' | 'TICKETBAI_ES' | 'ARCA_AR' | 'INTL_STANDARD';

export type AuthMethod = 'PASSWORD' | 'OAUTH' | 'PASSKEY';

export interface SessionUser {
	id: string;
	email: string;
	fullName: string;
	role: UserRole;
	mfaEnabled: boolean;
	mfaVerified: boolean;
	authMethod: AuthMethod;
	sessionId: string;
}

export interface DamageMarker {
	id: string;
	x: number; // percentage 0-100 on 2D vehicle SVG
	y: number; // percentage 0-100 on 2D vehicle SVG
	zone: string;
	severity: 'LEVE' | 'MODERADO' | 'SEVERO';
	note: string;
}

export interface CustomerPortalTokenPayload {
	jti: string;
	sub: string; // customer_id
	orderId: string;
	scope: 'CUSTOMER_PORTAL';
	iat: number;
	exp: number;
}

export interface DiagnosticResponse {
	obdCode: string;
	summary: string;
	probableCauses: Array<{
		title: string;
		probability: 'ALTA' | 'MEDIA' | 'BAJA';
		explanation: string;
	}>;
	guidedTests: string[];
	suggestedLabor: Array<{
		description: string;
		estimatedMinutes: number;
		suggestedPrice: number;
	}>;
	suggestedParts: Array<{
		skuHint: string;
		description: string;
		quantity: number;
		suggestedPrice: number;
	}>;
	privacyGuard: {
		piiRedacted: boolean;
		redactedCount: number;
		redactedCategories: string[];
		sanitizedPromptPreview: string;
	};
}

export interface AutoPilotDraftAction {
	id: string;
	actionType: 'ADD_LABOR' | 'ADD_PART' | 'UPDATE_STATUS' | 'ADD_NOTE';
	title: string;
	summary: string;
	payload: Record<string, unknown>;
	confidence: number;
}

export interface WorkOrderRow {
	id: string;
	order_number: string;
	vehicle_id: string;
	customer_id: string;
	assigned_mechanic_id: string | null;
	created_by: string;
	status: OrderStatus;
	priority: string;
	intake_notes: string;
	fuel_level: number;
	mileage_at_intake: number;
	damage_markers_json: string;
	signature_data_url: string | null;
	created_at: string;
	updated_at: string;
	plate: string;
	vin: string;
	brand: string;
	model: string;
	year: number;
	fuel_type: string;
	mileage: number;
	customer_name: string;
	mechanic_name: string | null;
}

export interface TimeLogRow {
	id: string;
	work_order_id: string;
	mechanic_id: string;
	mechanic_name: string;
	started_at: string;
	ended_at: string | null;
	duration_seconds: number;
	notes: string;
}

export interface AdminKanbanOrder extends WorkOrderRow {
	approved_total: number;
	logged_seconds: number;
	stayHours: number;
}
