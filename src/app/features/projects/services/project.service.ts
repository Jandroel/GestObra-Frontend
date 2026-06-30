import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ApiResponse, PageResponse } from '../../../core/auth/models/auth.models';
import { toHttpParams } from '../../../shared/utils/http-params.util';
import { Project, ProjectFilters, ProjectRequest, ProjectStatus, ProjectSummary } from '../models/project.models';

@Injectable({ providedIn: 'root' })
export class ProjectService {
  constructor(private readonly http: HttpClient) {}

  findAll(filters: ProjectFilters = {}): Observable<ApiResponse<PageResponse<Project>>> {
    return this.http.get<ApiResponse<PageResponse<Project>>>(`${environment.apiBaseUrl}/projects`, {
      params: toHttpParams({
        search: filters.search,
        status: filters.status,
        priority: filters.priority,
        clientId: filters.clientId,
        responsibleUserId: filters.responsibleUserId,
        dateFrom: filters.dateFrom,
        dateTo: filters.dateTo,
        page: filters.page ?? 0,
        size: filters.size ?? 10,
        sort: filters.sort ?? 'createdAt,desc'
      })
    });
  }

  findById(id: string): Observable<ApiResponse<Project>> {
    return this.http.get<ApiResponse<Project>>(`${environment.apiBaseUrl}/projects/${id}`);
  }

  summary(id: string): Observable<ApiResponse<ProjectSummary>> {
    return this.http.get<ApiResponse<ProjectSummary>>(`${environment.apiBaseUrl}/projects/${id}/summary`);
  }

  create(request: ProjectRequest): Observable<ApiResponse<Project>> {
    return this.http.post<ApiResponse<Project>>(`${environment.apiBaseUrl}/projects`, request);
  }

  update(id: string, request: ProjectRequest): Observable<ApiResponse<Project>> {
    return this.http.put<ApiResponse<Project>>(`${environment.apiBaseUrl}/projects/${id}`, request);
  }

  updateStatus(id: string, status: ProjectStatus): Observable<ApiResponse<Project>> {
    return this.http.patch<ApiResponse<Project>>(`${environment.apiBaseUrl}/projects/${id}/status`, { status });
  }

  updateProgress(id: string, progressPercentage: number): Observable<ApiResponse<Project>> {
    return this.http.patch<ApiResponse<Project>>(`${environment.apiBaseUrl}/projects/${id}/progress`, { progressPercentage });
  }
}
