import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ApiResponse, PageResponse } from '../../../core/auth/models/auth.models';
import { toHttpParams } from '../../../shared/utils/http-params.util';
import {
  ProgressReport,
  ProgressReportFilters,
  ProgressReportRequest,
  ProgressReportStatus,
  ProgressTimeline
} from '../models/progress.models';

@Injectable({ providedIn: 'root' })
export class ProgressReportService {
  constructor(private readonly http: HttpClient) {}

  findByProject(projectId: string, filters: ProgressReportFilters = {}): Observable<ApiResponse<PageResponse<ProgressReport>>> {
    return this.http.get<ApiResponse<PageResponse<ProgressReport>>>(`${environment.apiBaseUrl}/projects/${projectId}/progress-reports`, {
      params: toHttpParams({
        search: filters.search,
        status: filters.status,
        dateFrom: filters.dateFrom,
        dateTo: filters.dateTo,
        createdBy: filters.createdBy,
        page: filters.page ?? 0,
        size: filters.size ?? 10,
        sort: filters.sort ?? 'reportDate,desc'
      })
    });
  }

  findById(id: string): Observable<ApiResponse<ProgressReport>> {
    return this.http.get<ApiResponse<ProgressReport>>(`${environment.apiBaseUrl}/progress-reports/${id}`);
  }

  timeline(projectId: string): Observable<ApiResponse<ProgressTimeline>> {
    return this.http.get<ApiResponse<ProgressTimeline>>(`${environment.apiBaseUrl}/projects/${projectId}/progress-timeline`);
  }

  create(projectId: string, request: ProgressReportRequest): Observable<ApiResponse<ProgressReport>> {
    return this.http.post<ApiResponse<ProgressReport>>(`${environment.apiBaseUrl}/projects/${projectId}/progress-reports`, request);
  }

  update(id: string, request: ProgressReportRequest): Observable<ApiResponse<ProgressReport>> {
    return this.http.put<ApiResponse<ProgressReport>>(`${environment.apiBaseUrl}/progress-reports/${id}`, request);
  }

  updateStatus(id: string, status: ProgressReportStatus): Observable<ApiResponse<ProgressReport>> {
    return this.http.patch<ApiResponse<ProgressReport>>(`${environment.apiBaseUrl}/progress-reports/${id}/status`, { status });
  }

  delete(id: string): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${environment.apiBaseUrl}/progress-reports/${id}`);
  }
}
