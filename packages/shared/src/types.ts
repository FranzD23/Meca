export type ProductCategory = 'oil' | 'part' | 'service' | 'kit';

export type ProductBadge = 
  | 'Express 30 min'
  | 'Original'
  | 'Más Vendido'
  | 'Garantía Total'
  | 'Recomendado'
  | 'Express 45 min';

export interface ProductItem {
  id: string;
  name: string;
  sku: string;
  category: ProductCategory;
  categoryLabel: string;
  badge: ProductBadge;
  price: number;
  originalPrice?: number;
  estimatedTime: string;
  shortDescription: string;
  description: string;
  rating: number;
  reviewsCount: number;
  stock: number;
  image: string;
  specifications: {
    viscosity?: string;
    brand: string;
    vehicleCompatibility: string[];
    oemStandard?: string;
    warranty: string;
    baseType?: '100% Sintético' | 'Semi-Sintético' | 'Mineral' | 'Cerámica' | 'OEM Original';
    includedItems?: string[];
  };
  features: string[];
}

export type OrderProgressPhase = 
  | 'Recepción y triage de ingreso'
  | 'Diagnóstico computarizado y drenaje'
  | 'Cambio de filtros y lubricante sintético'
  | 'Control de calidad y torque de seguridad'
  | 'Listo para recoger en taller Mecánica D';

export interface WorkOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  licensePlate: string;
  vehicleMake: string;
  vehicleModel: string;
  vehicleYear: number;
  vehicleColor: string;
  mileage: number;
  serviceTitle: string;
  serviceCategory: ProductCategory;
  totalCost: number;
  receptionTime: string;
  estimatedDeliveryTime: string;
  progressPercentage: number; // 0, 25, 50, 85, 100
  currentPhase: OrderProgressPhase;
  technicianName: string;
  bayNumber: string;
  notes: string;
  isReadyForPickup: boolean;
  checklist: {
    item: string;
    completed: boolean;
  }[];
  installedItems: string[];
  updatedAt: string;
}

export interface CustomerMetric {
  id: string;
  customerName: string;
  phone: string;
  licensePlate: string;
  vehicle: string;
  currentMileage: number;
  nextServiceMileage: number;
  recommendedOil: string;
  statusCategory: 'Al día' | 'Próximo a vencer' | 'Mantenimiento Vencido';
  totalSpent: number;
  servicesCompleted: number;
  lastVisitDate: string;
}

export interface DatabaseStatus {
  status: 'ONLINE_HEALTHY' | 'SYNCHRONIZING' | 'OFFLINE';
  cluster: string;
  latencyMs: number;
  activePoolConnections: number;
  maxConnections: number;
  lastBackup: string;
  replicationLag: string;
  qps: number;
}
