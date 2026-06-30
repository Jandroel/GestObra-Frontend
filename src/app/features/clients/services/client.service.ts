import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ApiResponse, PageResponse } from '../../../core/auth/models/auth.models';
import { toHttpParams } from '../../../shared/utils/http-params.util';
import { Client, ClientFilters, ClientRequest, ClientStatus } from '../models/client.models';
import { Project } from '../../projects/models/project.models';

@Injectable({ providedIn: 'root' })
export class ClientService {
  constructor(private readonly http: HttpClient) {}

  findAll(filters: ClientFilters = {}): Observable<ApiResponse<PageResponse<Client>>> {
    return this.http.get<ApiResponse<PageResponse<Client>>>(`${environment.apiBaseUrl}/clients`, {
      params: toHttpParams({
        search: filters.search,
        status: filters.status,
        page: filters.page ?? 0,
        size: filters.size ?? 10,
        sort: filters.sort ?? 'createdAt,desc'
      })
    });
  }

  findById(id: string): Observable<ApiResponse<Client>> {
    return this.http.get<ApiResponse<Client>>(`${environment.apiBaseUrl}/clients/${id}`);
  }

  create(request: ClientRequest): Observable<ApiResponse<Client>> {
    return this.http.post<ApiResponse<Client>>(`${environment.apiBaseUrl}/clients`, request);
  }

  update(id: string, request: ClientRequest): Observable<ApiResponse<Client>> {
    return this.http.put<ApiResponse<Client>>(`${environment.apiBaseUrl}/clients/${id}`, request);
  }

  updateStatus(id: string, status: ClientStatus): Observable<ApiResponse<Client>> {
    return this.http.patch<ApiResponse<Client>>(`${environment.apiBaseUrl}/clients/${id}/status`, { status });
  }

  findProjects(id: string, page = 0, size = 10): Observable<ApiResponse<PageResponse<Project>>> {
    return this.http.get<ApiResponse<PageResponse<Project>>>(`${environment.apiBaseUrl}/clients/${id}/projects`, {
      params: toHttpParams({ page, size, sort: 'createdAt,desc' })
    });
  }
}
