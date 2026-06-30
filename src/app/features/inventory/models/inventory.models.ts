import type { MaterialSummary, StockStatus } from '../../materials/models/material.models';
import type { ProjectBrief, PurchaseSummary, UserBrief } from '../../purchases/models/purchase.models';

export type InventoryMovementType = 'IN' | 'OUT' | 'RETURN' | 'LOSS' | 'ADJUSTMENT';

export interface InventoryMovement {
  id: string;
  material: MaterialSummary;
  project?: ProjectBrief | null;
  purchase?: PurchaseSummary | null;
  type: InventoryMovementType;
  quantity: number;
  unitCost: number;
  totalCost: number;
  reason?: string | null;
  movementDate: string;
  createdBy?: UserBrief | null;
  stockBefore: number;
  stockAfter: number;
  createdAt: string;
}

export interface InventorySummary {
  totalMaterials: number;
  activeMaterials: number;
  lowStockMaterials: number;
  outOfStockMaterials: number;
  totalStockValue: number;
  recentMovements: InventoryMovement[];
  stockAlerts: StockAlert[];
}

export interface StockAlert {
  material: MaterialSummary;
  minimumStock: number;
  shortage: number;
}

export interface MaterialKardex {
  material: MaterialSummary;
  movements: InventoryMovement[];
  currentStock: number;
  minimumStock: number;
  stockStatus: StockStatus;
}

export interface InventoryMovementRequest {
  materialId: string;
  projectId?: string | null;
  purchaseId?: string | null;
  quantity: number;
  unitCost: number;
  reason?: string | null;
  movementDate: string;
}

export interface InventoryMovementFilters {
  search?: string;
  materialId?: string;
  projectId?: string;
  purchaseId?: string;
  type?: InventoryMovementType | '';
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  size?: number;
  sort?: string;
}
