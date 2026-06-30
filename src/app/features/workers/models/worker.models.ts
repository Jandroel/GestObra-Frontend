export type WorkerStatus = 'AVAILABLE' | 'ASSIGNED' | 'INACTIVE';
export type WorkerTrade =
  | 'MASTER_BUILDER'
  | 'MASON'
  | 'ELECTRICIAN'
  | 'PLUMBER'
  | 'PAINTER'
  | 'CARPENTER'
  | 'WELDER'
  | 'HELPER'
  | 'SUPERVISOR'
  | 'OTHER';

export interface Worker {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  documentNumber: string;
  phone?: string | null;
  email?: string | null;
  trade: WorkerTrade;
  dailyRate: number;
  status: WorkerStatus;
  currentProjectCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface WorkerRequest {
  firstName: string;
  lastName: string;
  documentNumber: string;
  phone?: string | null;
  email?: string | null;
  trade: WorkerTrade;
  dailyRate: number;
  status?: WorkerStatus;
}

export interface WorkerAvailability {
  id: string;
  fullName: string;
  trade: WorkerTrade;
  status: WorkerStatus;
  available: boolean;
}

export interface WorkerSummary {
  id: string;
  fullName: string;
  documentNumber: string;
  trade: WorkerTrade;
  status: WorkerStatus;
}

export interface WorkerFilters {
  search?: string;
  status?: WorkerStatus | '';
  trade?: WorkerTrade | '';
  page?: number;
  size?: number;
  sort?: string;
}
