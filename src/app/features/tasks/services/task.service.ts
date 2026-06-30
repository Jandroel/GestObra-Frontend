import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ApiResponse, PageResponse } from '../../../core/auth/models/auth.models';
import { toHttpParams } from '../../../shared/utils/http-params.util';
import { Task, TaskAssignRequest, TaskFilters, TaskRequest, TaskStatus } from '../models/task.models';

@Injectable({ providedIn: 'root' })
export class TaskService {
  constructor(private readonly http: HttpClient) {}

  findAll(filters: TaskFilters = {}): Observable<ApiResponse<PageResponse<Task>>> {
    return this.http.get<ApiResponse<PageResponse<Task>>>(`${environment.apiBaseUrl}/tasks`, {
      params: this.params(filters)
    });
  }

  byProject(projectId: string, filters: TaskFilters = {}): Observable<ApiResponse<PageResponse<Task>>> {
    return this.http.get<ApiResponse<PageResponse<Task>>>(`${environment.apiBaseUrl}/projects/${projectId}/tasks`, {
      params: this.params({ ...filters, projectId: undefined })
    });
  }

  overdue(): Observable<ApiResponse<PageResponse<Task>>> {
    return this.http.get<ApiResponse<PageResponse<Task>>>(`${environment.apiBaseUrl}/tasks/overdue`, {
      params: toHttpParams({ page: 0, size: 20, sort: 'dueDate,asc' })
    });
  }

  criticalPending(): Observable<ApiResponse<PageResponse<Task>>> {
    return this.http.get<ApiResponse<PageResponse<Task>>>(`${environment.apiBaseUrl}/tasks/critical-pending`, {
      params: toHttpParams({ page: 0, size: 20, sort: 'dueDate,asc' })
    });
  }

  findById(id: string): Observable<ApiResponse<Task>> {
    return this.http.get<ApiResponse<Task>>(`${environment.apiBaseUrl}/tasks/${id}`);
  }

  create(projectId: string, request: TaskRequest): Observable<ApiResponse<Task>> {
    return this.http.post<ApiResponse<Task>>(`${environment.apiBaseUrl}/projects/${projectId}/tasks`, request);
  }

  update(id: string, request: TaskRequest): Observable<ApiResponse<Task>> {
    return this.http.put<ApiResponse<Task>>(`${environment.apiBaseUrl}/tasks/${id}`, request);
  }

  updateStatus(id: string, status: TaskStatus): Observable<ApiResponse<Task>> {
    return this.http.patch<ApiResponse<Task>>(`${environment.apiBaseUrl}/tasks/${id}/status`, { status });
  }

  assign(id: string, request: TaskAssignRequest): Observable<ApiResponse<Task>> {
    return this.http.patch<ApiResponse<Task>>(`${environment.apiBaseUrl}/tasks/${id}/assign`, request);
  }

  delete(id: string): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${environment.apiBaseUrl}/tasks/${id}`);
  }

  private params(filters: TaskFilters) {
    return toHttpParams({
      search: filters.search,
      projectId: filters.projectId,
      status: filters.status,
      priority: filters.priority,
      assignedToUserId: filters.assignedToUserId,
      isCritical: filters.isCritical,
      overdue: filters.overdue,
      dateFrom: filters.dateFrom,
      dateTo: filters.dateTo,
      page: filters.page ?? 0,
      size: filters.size ?? 10,
      sort: filters.sort ?? 'createdAt,desc'
    });
  }
}
