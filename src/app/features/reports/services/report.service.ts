import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ApiResponse } from '../../../core/auth/models/auth.models';
import { toHttpParams } from '../../../shared/utils/http-params.util';
import {
  DailyLogsReport,
  InventoryStockReport,
  MaterialUsageReport,
  PendingTasksReport,
  ProjectCostsReport,
  ProjectProgressReport,
  ProjectWorkersReport,
  PurchasesReport,
  ReportExportRequest,
  ReportExportResponse,
  ReportFilters
} from '../models/report.models';

@Injectable({ providedIn: 'root' })
export class ReportService {
  constructor(private readonly http: HttpClient) {}

  projectProgress(filters: ReportFilters = {}): Observable<ApiResponse<ProjectProgressReport[]>> {
    return this.get<ProjectProgressReport>('project-progress', filters);
  }

  projectCosts(filters: ReportFilters = {}): Observable<ApiResponse<ProjectCostsReport[]>> {
    return this.get<ProjectCostsReport>('project-costs', filters);
  }

  materialUsage(filters: ReportFilters = {}): Observable<ApiResponse<MaterialUsageReport[]>> {
    return this.get<MaterialUsageReport>('material-usage', filters);
  }

  purchases(filters: ReportFilters = {}): Observable<ApiResponse<PurchasesReport[]>> {
    return this.get<PurchasesReport>('purchases', filters);
  }

  projectWorkers(filters: ReportFilters = {}): Observable<ApiResponse<ProjectWorkersReport[]>> {
    return this.get<ProjectWorkersReport>('project-workers', filters);
  }

  pendingTasks(filters: ReportFilters = {}): Observable<ApiResponse<PendingTasksReport[]>> {
    return this.get<PendingTasksReport>('pending-tasks', filters);
  }

  dailyLogs(filters: ReportFilters = {}): Observable<ApiResponse<DailyLogsReport[]>> {
    return this.get<DailyLogsReport>('daily-logs', filters);
  }

  inventoryStock(filters: ReportFilters = {}): Observable<ApiResponse<InventoryStockReport[]>> {
    return this.get<InventoryStockReport>('inventory-stock', filters);
  }

  export(request: ReportExportRequest): Observable<ApiResponse<ReportExportResponse>> {
    return this.http.post<ApiResponse<ReportExportResponse>>(`${environment.apiBaseUrl}/reports/export`, request);
  }

  private get<T>(path: string, filters: ReportFilters): Observable<ApiResponse<T[]>> {
    return this.http.get<ApiResponse<T[]>>(`${environment.apiBaseUrl}/reports/${path}`, {
      params: toHttpParams(filters)
    });
  }
}
