import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ApiResponse, PageResponse } from '../../../core/auth/models/auth.models';
import { toHttpParams } from '../../../shared/utils/http-params.util';
import {
  InventoryMovement,
  InventoryMovementFilters,
  InventoryMovementRequest,
  InventoryMovementType,
  InventorySummary,
  MaterialKardex
} from '../models/inventory.models';

@Injectable({ providedIn: 'root' })
export class InventoryService {
  constructor(private readonly http: HttpClient) {}

  findMovements(filters: InventoryMovementFilters = {}): Observable<ApiResponse<PageResponse<InventoryMovement>>> {
    return this.http.get<ApiResponse<PageResponse<InventoryMovement>>>(`${environment.apiBaseUrl}/inventory/movements`, {
      params: toHttpParams({
        search: filters.search,
        materialId: filters.materialId,
        projectId: filters.projectId,
        purchaseId: filters.purchaseId,
        type: filters.type,
        dateFrom: filters.dateFrom,
        dateTo: filters.dateTo,
        page: filters.page ?? 0,
        size: filters.size ?? 10,
        sort: filters.sort ?? 'createdAt,desc'
      })
    });
  }

  findMovement(id: string): Observable<ApiResponse<InventoryMovement>> {
    return this.http.get<ApiResponse<InventoryMovement>>(`${environment.apiBaseUrl}/inventory/movements/${id}`);
  }

  summary(): Observable<ApiResponse<InventorySummary>> {
    return this.http.get<ApiResponse<InventorySummary>>(`${environment.apiBaseUrl}/inventory/summary`);
  }

  kardex(materialId: string): Observable<ApiResponse<MaterialKardex>> {
    return this.http.get<ApiResponse<MaterialKardex>>(`${environment.apiBaseUrl}/inventory/materials/${materialId}/kardex`);
  }

  register(type: InventoryMovementType, request: InventoryMovementRequest): Observable<ApiResponse<InventoryMovement>> {
    const path = type.toLowerCase();
    const endpoint = path === 'return' ? 'return' : path;
    return this.http.post<ApiResponse<InventoryMovement>>(`${environment.apiBaseUrl}/inventory/movements/${endpoint}`, request);
  }
}
