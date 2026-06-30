import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ApiResponse, PageResponse } from '../../../core/auth/models/auth.models';
import { toHttpParams } from '../../../shared/utils/http-params.util';
import { Worker, WorkerAvailability, WorkerFilters, WorkerRequest, WorkerStatus } from '../models/worker.models';
import { WorkerProjectHistory } from '../../project-workers/models/project-worker.models';

@Injectable({ providedIn: 'root' })
export class WorkerService {
  constructor(private readonly http: HttpClient) {}

  findAll(filters: WorkerFilters = {}): Observable<ApiResponse<PageResponse<Worker>>> {
    return this.http.get<ApiResponse<PageResponse<Worker>>>(`${environment.apiBaseUrl}/workers`, {
      params: toHttpParams({
        search: filters.search,
        status: filters.status,
        trade: filters.trade,
        page: filters.page ?? 0,
        size: filters.size ?? 10,
        sort: filters.sort ?? 'createdAt,desc'
      })
    });
  }

  availability(search = ''): Observable<ApiResponse<PageResponse<WorkerAvailability>>> {
    return this.http.get<ApiResponse<PageResponse<WorkerAvailability>>>(`${environment.apiBaseUrl}/workers/availability`, {
      params: toHttpParams({ search, page: 0, size: 50, sort: 'firstName,asc' })
    });
  }

  findById(id: string): Observable<ApiResponse<Worker>> {
    return this.http.get<ApiResponse<Worker>>(`${environment.apiBaseUrl}/workers/${id}`);
  }

  create(request: WorkerRequest): Observable<ApiResponse<Worker>> {
    return this.http.post<ApiResponse<Worker>>(`${environment.apiBaseUrl}/workers`, request);
  }

  update(id: string, request: WorkerRequest): Observable<ApiResponse<Worker>> {
    return this.http.put<ApiResponse<Worker>>(`${environment.apiBaseUrl}/workers/${id}`, request);
  }

  updateStatus(id: string, status: WorkerStatus): Observable<ApiResponse<Worker>> {
    return this.http.patch<ApiResponse<Worker>>(`${environment.apiBaseUrl}/workers/${id}/status`, { status });
  }

  findProjects(id: string): Observable<ApiResponse<PageResponse<WorkerProjectHistory>>> {
    return this.http.get<ApiResponse<PageResponse<WorkerProjectHistory>>>(`${environment.apiBaseUrl}/workers/${id}/projects`, {
      params: toHttpParams({ page: 0, size: 20, sort: 'createdAt,desc' })
    });
  }
}
