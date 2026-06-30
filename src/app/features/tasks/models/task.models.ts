import type { ProjectBrief, UserBrief } from '../../../shared/models/brief.models';

export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'BLOCKED' | 'DONE' | 'CANCELLED';

export interface Task {
  id: string;
  project: ProjectBrief;
  title: string;
  description?: string | null;
  assignedToUser?: UserBrief | null;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate?: string | null;
  isCritical: boolean;
  isOverdue: boolean;
  createdBy?: UserBrief | null;
  createdAt: string;
  updatedAt: string;
  completedAt?: string | null;
}

export interface TaskRequest {
  title: string;
  description?: string | null;
  assignedToUserId?: string | null;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate?: string | null;
  isCritical: boolean;
}

export type TaskUpdateRequest = TaskRequest;

export interface TaskStatusUpdateRequest {
  status: TaskStatus;
}

export interface TaskAssignRequest {
  assignedToUserId?: string | null;
}

export interface TaskSummary {
  id: string;
  title: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate?: string | null;
  isCritical: boolean;
  isOverdue: boolean;
}

export interface TaskFilters {
  search?: string;
  projectId?: string;
  status?: TaskStatus | '';
  priority?: TaskPriority | '';
  assignedToUserId?: string;
  isCritical?: boolean | '';
  overdue?: boolean | '';
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  size?: number;
  sort?: string;
}
