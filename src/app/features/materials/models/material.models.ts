export type MaterialUnit =
  | 'UNIT'
  | 'KG'
  | 'M'
  | 'M2'
  | 'M3'
  | 'LITER'
  | 'GALLON'
  | 'BAG'
  | 'BOX'
  | 'TON';

export type MaterialStatus = 'ACTIVE' | 'INACTIVE';
export type StockStatus = 'NORMAL' | 'LOW_STOCK' | 'OUT_OF_STOCK';

export interface Material {
  id: string;
  sku: string;
  name: string;
  description?: string | null;
  category?: string | null;
  unit: MaterialUnit;
  currentStock: number;
  minimumStock: number;
  referenceCost: number;
  status: MaterialStatus;
  stockStatus: StockStatus;
  lastMovementDate?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface MaterialSummary {
  id: string;
  sku: string;
  name: string;
  unit: MaterialUnit;
  currentStock: number;
  status: MaterialStatus;
  stockStatus: StockStatus;
}

export interface LowStockMaterial {
  id: string;
  sku: string;
  name: string;
  unit: MaterialUnit;
  currentStock: number;
  minimumStock: number;
  stockStatus: StockStatus;
}

export interface MaterialRequest {
  sku: string;
  name: string;
  description?: string | null;
  category?: string | null;
  unit: MaterialUnit;
  minimumStock: number;
  referenceCost: number;
  status?: MaterialStatus;
}

export interface MaterialFilters {
  search?: string;
  status?: MaterialStatus | '';
  category?: string;
  unit?: MaterialUnit | '';
  stockStatus?: StockStatus | '';
  page?: number;
  size?: number;
  sort?: string;
}
