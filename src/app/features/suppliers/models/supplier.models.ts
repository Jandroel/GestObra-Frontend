import type { PageResponse } from '../../../core/auth/models/auth.models';
import type { Purchase } from '../../purchases/models/purchase.models';

export type SupplierStatus = 'ACTIVE' | 'INACTIVE';

export interface Supplier {
  id: string;
  name: string;
  documentNumber?: string | null;
  email?: string | null;
  phone?: string | null;
  address?: string | null;
  contactName?: string | null;
  status: SupplierStatus;
  purchaseCount: number;
  lastPurchaseDate?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SupplierSummary {
  id: string;
  name: string;
  documentNumber?: string | null;
  status: SupplierStatus;
}

export interface SupplierRequest {
  name: string;
  documentNumber?: string | null;
  email?: string | null;
  phone?: string | null;
  address?: string | null;
  contactName?: string | null;
  status?: SupplierStatus;
}

export interface SupplierFilters {
  search?: string;
  status?: SupplierStatus | '';
  page?: number;
  size?: number;
  sort?: string;
}

export type SupplierPurchasesPage = PageResponse<Purchase>;
