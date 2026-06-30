import type { ProjectBrief, UserBrief } from '../../../shared/models/brief.models';

export type ProgressReportStatus = 'DRAFT' | 'SUBMITTED' | 'APPROVED' | 'REJECTED';

export interface ProgressEvidence {
  id: string;
  progressReportId: string;
  projectId: string;
  fileName: string;
  originalFileName: string;
  fileUrl: string;
  contentType: string;
  sizeBytes: number;
  caption?: string | null;
  uploadedBy?: UserBrief | null;
  uploadedAt: string;
}

export interface ProgressEvidenceUploadResponse {
  evidence: ProgressEvidence;
  message: string;
}

export interface ProgressReport {
  id: string;
  project: ProjectBrief;
  reportDate: string;
  percentage: number;
  description: string;
  observations?: string | null;
  status: ProgressReportStatus;
  createdBy?: UserBrief | null;
  evidences: ProgressEvidence[];
  createdAt: string;
  updatedAt: string;
}

export interface ProgressReportRequest {
  reportDate: string;
  percentage: number;
  description: string;
  observations?: string | null;
  status?: ProgressReportStatus | null;
}

export type ProgressReportUpdateRequest = ProgressReportRequest;

export interface ProgressReportStatusUpdateRequest {
  status: ProgressReportStatus;
}

export interface ProgressTimeline {
  projectId: string;
  projectName: string;
  currentProgressPercentage: number;
  reports: ProgressReport[];
}

export interface ProgressReportFilters {
  search?: string;
  status?: ProgressReportStatus | '';
  dateFrom?: string;
  dateTo?: string;
  createdBy?: string;
  page?: number;
  size?: number;
  sort?: string;
}

export interface ProgressEvidenceFilters {
  projectId?: string;
  progressReportId?: string;
  contentType?: string;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  size?: number;
  sort?: string;
}
