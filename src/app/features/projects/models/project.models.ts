import type { ClientSummary } from '../../clients/models/client.models';

export type ProjectStatus = 'PLANNED' | 'IN_PROGRESS' | 'PAUSED' | 'COMPLETED' | 'CANCELLED';
export type ProjectPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface ResponsibleUserSummary {
  id: string;
  fullName: string;
  email: string;
  roles: string[];
}

export interface Project {
  id: string;
  code: string;
  name: string;
  description?: string | null;
  location?: string | null;
  client: ClientSummary;
  responsibleUser?: ResponsibleUserSummary | null;
  startDate: string;
  endDate?: string | null;
  estimatedBudget: number;
  actualCost: number;
  progressPercentage: number;
  status: ProjectStatus;
  priority: ProjectPriority;
  workerCount: number;
  activeTaskCount: number;
  overdueTaskCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectRequest {
  code: string;
  name: string;
  description?: string | null;
  location?: string | null;
  clientId: string;
  responsibleUserId?: string | null;
  startDate: string;
  endDate?: string | null;
  estimatedBudget: number;
  progressPercentage?: number;
  status?: ProjectStatus;
  priority?: ProjectPriority;
}

export interface ProjectSummary {
  id: string;
  code: string;
  name: string;
  status: ProjectStatus;
  progressPercentage: number;
  estimatedBudget: number;
  actualCost: number;
  remainingBudget: number;
  workerCount: number;
  activeTasks: number;
  overdueTasks: number;
}

export interface ProjectFilters {
  search?: string;
  status?: ProjectStatus | '';
  priority?: ProjectPriority | '';
  clientId?: string;
  responsibleUserId?: string;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  size?: number;
  sort?: string;
}
