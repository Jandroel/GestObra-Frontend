import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ApiResponse, PageResponse } from '../../../core/auth/models/auth.models';
import { toHttpParams } from '../../../shared/utils/http-params.util';
import { DailyLog, DailyLogFilters, DailyLogRequest } from '../models/daily-log.models';

@Injectable({ providedIn: 'root' })
export class DailyLogService {
  constructor(private readonly http: HttpClient) {}

  findAll(filters: DailyLogFilters = {}): Observable<ApiResponse<PageResponse<DailyLog>>> {
    return this.http.get<ApiResponse<PageResponse<DailyLog>>>(`${environment.apiBaseUrl}/daily-logs`, {
      params: this.params(filters)
    });
  }

  byProject(projectId: string, filters: DailyLogFilters = {}): Observable<ApiResponse<PageResponse<DailyLog>>> {
    return this.http.get<ApiResponse<PageResponse<DailyLog>>>(`${environment.apiBaseUrl}/projects/${projectId}/daily-logs`, {
      params: this.params({ ...filters, projectId: undefined })
    });
  }

  recent(): Observable<ApiResponse<PageResponse<DailyLog>>> {
    return this.http.get<ApiResponse<PageResponse<DailyLog>>>(`${environment.apiBaseUrl}/daily-logs/recent`, {
      params: toHttpParams({ page: 0, size: 10, sort: 'logDate,desc' })
    });
  }

  findById(id: string): Observable<ApiResponse<DailyLog>> {
    return this.http.get<ApiResponse<DailyLog>>(`${environment.apiBaseUrl}/daily-logs/${id}`);
  }

  create(projectId: string, request: DailyLogRequest): Observable<ApiResponse<DailyLog>> {
    return this.http.post<ApiResponse<DailyLog>>(`${environment.apiBaseUrl}/projects/${projectId}/daily-logs`, request);
  }

  update(id: string, request: DailyLogRequest): Observable<ApiResponse<DailyLog>> {
    return this.http.put<ApiResponse<DailyLog>>(`${environment.apiBaseUrl}/daily-logs/${id}`, request);
  }

  delete(id: string): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${environment.apiBaseUrl}/daily-logs/${id}`);
  }

  private params(filters: DailyLogFilters) {
    return toHttpParams({
      search: filters.search,
      projectId: filters.projectId,
      weather: filters.weather,
      dateFrom: filters.dateFrom,
      dateTo: filters.dateTo,
      createdBy: filters.createdBy,
      page: filters.page ?? 0,
      size: filters.size ?? 10,
      sort: filters.sort ?? 'logDate,desc'
    });
  }
}
