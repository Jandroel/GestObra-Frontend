import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ApiResponse, PageResponse } from '../../../core/auth/models/auth.models';
import { toHttpParams } from '../../../shared/utils/http-params.util';
import { ProgressEvidence, ProgressEvidenceFilters, ProgressEvidenceUploadResponse } from '../models/progress.models';
import { FileUploadService } from './file-upload.service';

@Injectable({ providedIn: 'root' })
export class ProgressEvidenceService {
  constructor(
    private readonly http: HttpClient,
    private readonly fileUploadService: FileUploadService
  ) {}

  upload(progressReportId: string, file: File, caption?: string | null): Observable<ApiResponse<ProgressEvidenceUploadResponse>> {
    return this.http.post<ApiResponse<ProgressEvidenceUploadResponse>>(
      `${environment.apiBaseUrl}/progress-reports/${progressReportId}/evidences`,
      this.fileUploadService.buildEvidenceFormData(file, caption)
    );
  }

  findAll(filters: ProgressEvidenceFilters = {}): Observable<ApiResponse<PageResponse<ProgressEvidence>>> {
    return this.http.get<ApiResponse<PageResponse<ProgressEvidence>>>(`${environment.apiBaseUrl}/evidences`, {
      params: toHttpParams({
        projectId: filters.projectId,
        progressReportId: filters.progressReportId,
        contentType: filters.contentType,
        dateFrom: filters.dateFrom,
        dateTo: filters.dateTo,
        page: filters.page ?? 0,
        size: filters.size ?? 10,
        sort: filters.sort ?? 'uploadedAt,desc'
      })
    });
  }

  byProgressReport(progressReportId: string): Observable<ApiResponse<ProgressEvidence[]>> {
    return this.http.get<ApiResponse<ProgressEvidence[]>>(`${environment.apiBaseUrl}/progress-reports/${progressReportId}/evidences`);
  }

  byProject(projectId: string): Observable<ApiResponse<ProgressEvidence[]>> {
    return this.http.get<ApiResponse<ProgressEvidence[]>>(`${environment.apiBaseUrl}/projects/${projectId}/evidences`);
  }

  findById(id: string): Observable<ApiResponse<ProgressEvidence>> {
    return this.http.get<ApiResponse<ProgressEvidence>>(`${environment.apiBaseUrl}/evidences/${id}`);
  }

  delete(id: string): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${environment.apiBaseUrl}/evidences/${id}`);
  }
}
