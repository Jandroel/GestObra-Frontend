import type { PageResponse } from '../../../core/auth/models/auth.models';
import type { Project } from '../../projects/models/project.models';

export type ClientStatus = 'ACTIVE' | 'INACTIVE';

export interface Client {
  id: string;
  name: string;
  documentNumber?: string | null;
  email?: string | null;
  phone?: string | null;
  address?: string | null;
  contactName?: string | null;
  status: ClientStatus;
  projectCount: number;
  activeProjectCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface ClientSummary {
  id: string;
  name: string;
  documentNumber?: string | null;
  email?: string | null;
  phone?: string | null;
  status: ClientStatus;
}

export interface ClientRequest {
  name: string;
  documentNumber?: string | null;
  email?: string | null;
  phone?: string | null;
  address?: string | null;
  contactName?: string | null;
  status?: ClientStatus;
}

export interface ClientFilters {
  search?: string;
  status?: ClientStatus | '';
  page?: number;
  size?: number;
  sort?: string;
}

export type ClientProjectsPage = PageResponse<Project>;
