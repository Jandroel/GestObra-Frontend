import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ApiResponse, PageResponse } from '../../../core/auth/models/auth.models';
import { toHttpParams } from '../../../shared/utils/http-params.util';
import { ProjectExpense, ProjectExpenseFilters, ProjectExpenseRequest, ProjectExpenseUpdateRequest } from '../models/cost.models';

@Injectable({ providedIn: 'root' })
export class ProjectExpenseService {
  constructor(private readonly http: HttpClient) {}

  findAll(filters: ProjectExpenseFilters = {}): Observable<ApiResponse<PageResponse<ProjectExpense>>> {
    return this.http.get<ApiResponse<PageResponse<ProjectExpense>>>(`${environment.apiBaseUrl}/costs/expenses`, {
      params: toHttpParams({
        search: filters.search,
        projectId: filters.projectId,
        category: filters.category,
        dateFrom: filters.dateFrom,
        dateTo: filters.dateTo,
        createdBy: filters.createdBy,
        page: filters.page ?? 0,
        size: filters.size ?? 10,
        sort: filters.sort ?? 'expenseDate,desc'
      })
    });
  }

  findById(id: string): Observable<ApiResponse<ProjectExpense>> {
    return this.http.get<ApiResponse<ProjectExpense>>(`${environment.apiBaseUrl}/costs/expenses/${id}`);
  }

  create(projectId: string, request: ProjectExpenseRequest): Observable<ApiResponse<ProjectExpense>> {
    return this.http.post<ApiResponse<ProjectExpense>>(`${environment.apiBaseUrl}/projects/${projectId}/expenses`, request);
  }

  update(id: string, request: ProjectExpenseUpdateRequest): Observable<ApiResponse<ProjectExpense>> {
    return this.http.put<ApiResponse<ProjectExpense>>(`${environment.apiBaseUrl}/costs/expenses/${id}`, request);
  }

  delete(id: string): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${environment.apiBaseUrl}/costs/expenses/${id}`);
  }
}
