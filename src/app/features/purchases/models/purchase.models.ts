import type { RoleName } from '../../../core/auth/models/auth.models';
import type { MaterialSummary } from '../../materials/models/material.models';
import type { ProjectStatus } from '../../projects/models/project.models';
import type { SupplierSummary } from '../../suppliers/models/supplier.models';

export type PurchaseStatus = 'DRAFT' | 'ORDERED' | 'RECEIVED' | 'CANCELLED';

export interface UserBrief {
  id: string;
  fullName: string;
  email: string;
  roles?: RoleName[];
}

export interface ProjectBrief {
  id: string;
  code: string;
  name: string;
  status: ProjectStatus;
}

export interface PurchaseItem {
  id: string;
  material: MaterialSummary;
  description?: string | null;
  quantity: number;
  unitCost: number;
  total: number;
}

export interface PurchaseSummary {
  id: string;
  purchaseNumber: string;
  purchaseDate: string;
  status: PurchaseStatus;
  total: number;
}

export interface Purchase {
  id: string;
  supplier: SupplierSummary;
  project?: ProjectBrief | null;
  purchaseNumber: string;
  purchaseDate: string;
  status: PurchaseStatus;
  items: PurchaseItem[];
  subtotal: number;
  tax: number;
  total: number;
  notes?: string | null;
  createdBy?: UserBrief | null;
  createdAt: string;
  updatedAt: string;
  receivedAt?: string | null;
  receivedBy?: UserBrief | null;
}

export interface PurchaseItemRequest {
  materialId: string;
  description?: string | null;
  quantity: number;
  unitCost: number;
}

export interface PurchaseRequest {
  supplierId: string;
  projectId?: string | null;
  purchaseNumber: string;
  purchaseDate: string;
  tax: number;
  notes?: string | null;
  status?: PurchaseStatus;
  items: PurchaseItemRequest[];
}

export interface PurchaseReceiveRequest {
  notes?: string | null;
}

export interface PurchaseFilters {
  search?: string;
  status?: PurchaseStatus | '';
  supplierId?: string;
  projectId?: string;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  size?: number;
  sort?: string;
}
