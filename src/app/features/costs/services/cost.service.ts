import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ApiResponse, PageResponse } from '../../../core/auth/models/auth.models';
import { toHttpParams } from '../../../shared/utils/http-params.util';
import { CostCategoryFilters, CostCategorySummary, ProjectCostBreakdown, ProjectCostFilters, ProjectCostSummary } from '../models/cost.models';

@Injectable({ providedIn: 'root' })
export class CostService {
  constructor(private readonly http: HttpClient) {}

  projectSummaries(filters: ProjectCostFilters = {}): Observable<ApiResponse<PageResponse<ProjectCostSummary>>> {
    return this.http.get<ApiResponse<PageResponse<ProjectCostSummary>>>(`${environment.apiBaseUrl}/costs/project-summaries`, {
      params: toHttpParams({
        search: filters.search,
        status: filters.status,
        clientId: filters.clientId,
        page: filters.page ?? 0,
        size: filters.size ?? 10,
        sort: filters.sort ?? 'name,asc'
      })
    });
  }

  projectSummary(projectId: string): Observable<ApiResponse<ProjectCostSummary>> {
    return this.http.get<ApiResponse<ProjectCostSummary>>(`${environment.apiBaseUrl}/projects/${projectId}/cost-summary`);
  }

  projectCosts(projectId: string): Observable<ApiResponse<ProjectCostBreakdown>> {
    return this.http.get<ApiResponse<ProjectCostBreakdown>>(`${environment.apiBaseUrl}/projects/${projectId}/costs`);
  }

  projectBreakdown(projectId: string): Observable<ApiResponse<ProjectCostBreakdown>> {
    return this.http.get<ApiResponse<ProjectCostBreakdown>>(`${environment.apiBaseUrl}/projects/${projectId}/cost-breakdown`);
  }

  categoriesSummary(filters: CostCategoryFilters = {}): Observable<ApiResponse<CostCategorySummary[]>> {
    return this.http.get<ApiResponse<CostCategorySummary[]>>(`${environment.apiBaseUrl}/costs/categories-summary`, {
      params: toHttpParams(filters)
    });
  }

  overBudgetProjects(filters: Pick<ProjectCostFilters, 'page' | 'size' | 'sort'> = {}): Observable<ApiResponse<PageResponse<ProjectCostSummary>>> {
    return this.http.get<ApiResponse<PageResponse<ProjectCostSummary>>>(`${environment.apiBaseUrl}/costs/over-budget-projects`, {
      params: toHttpParams({
        page: filters.page ?? 0,
        size: filters.size ?? 10,
        sort: filters.sort ?? 'budgetVariance,desc'
      })
    });
  }
}
