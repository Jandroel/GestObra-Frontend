import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ApiResponse } from '../../../core/auth/models/auth.models';
import { DashboardCostSummary, DashboardSummary, InventoryAlert, ProjectStatusSummary, RecentActivity, TaskAlert } from '../models/dashboard.models';

@Injectable({ providedIn: 'root' })
export class DashboardService {
  constructor(private readonly http: HttpClient) {}

  summary(): Observable<ApiResponse<DashboardSummary>> {
    return this.http.get<ApiResponse<DashboardSummary>>(`${environment.apiBaseUrl}/dashboard/summary`);
  }

  projects(): Observable<ApiResponse<ProjectStatusSummary[]>> {
    return this.http.get<ApiResponse<ProjectStatusSummary[]>>(`${environment.apiBaseUrl}/dashboard/projects`);
  }

  costs(): Observable<ApiResponse<DashboardCostSummary>> {
    return this.http.get<ApiResponse<DashboardCostSummary>>(`${environment.apiBaseUrl}/dashboard/costs`);
  }

  inventoryAlerts(): Observable<ApiResponse<InventoryAlert[]>> {
    return this.http.get<ApiResponse<InventoryAlert[]>>(`${environment.apiBaseUrl}/dashboard/inventory-alerts`);
  }

  taskAlerts(): Observable<ApiResponse<TaskAlert[]>> {
    return this.http.get<ApiResponse<TaskAlert[]>>(`${environment.apiBaseUrl}/dashboard/task-alerts`);
  }

  recentActivity(): Observable<ApiResponse<RecentActivity[]>> {
    return this.http.get<ApiResponse<RecentActivity[]>>(`${environment.apiBaseUrl}/dashboard/recent-activity`);
  }
}
