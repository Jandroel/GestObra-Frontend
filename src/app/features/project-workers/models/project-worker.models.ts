import type { WorkerSummary } from '../../workers/models/worker.models';
import type { ProjectStatus } from '../../projects/models/project.models';

export type AssignmentStatus = 'ACTIVE' | 'FINISHED' | 'CANCELLED';

export interface ProjectBrief {
  id: string;
  code: string;
  name: string;
  status: ProjectStatus;
}

export interface ProjectWorker {
  id: string;
  project: ProjectBrief;
  worker: WorkerSummary;
  roleOnProject: string;
  startDate: string;
  endDate?: string | null;
  agreedDailyRate: number;
  status: AssignmentStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectWorkerRequest {
  workerId: string;
  roleOnProject: string;
  startDate: string;
  endDate?: string | null;
  agreedDailyRate: number;
}

export interface ProjectWorkerUpdateRequest {
  roleOnProject: string;
  startDate: string;
  endDate?: string | null;
  agreedDailyRate: number;
}

export interface ProjectWorkerFinishRequest {
  endDate: string;
}

export interface WorkerProjectHistory {
  assignmentId: string;
  project: ProjectBrief;
  roleOnProject: string;
  startDate: string;
  endDate?: string | null;
  agreedDailyRate: number;
  status: AssignmentStatus;
}
