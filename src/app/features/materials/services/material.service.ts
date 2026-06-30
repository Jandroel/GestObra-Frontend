import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ApiResponse, PageResponse } from '../../../core/auth/models/auth.models';
import { toHttpParams } from '../../../shared/utils/http-params.util';
import { LowStockMaterial, Material, MaterialFilters, MaterialRequest, MaterialStatus } from '../models/material.models';

@Injectable({ providedIn: 'root' })
export class MaterialService {
  constructor(private readonly http: HttpClient) {}

  findAll(filters: MaterialFilters = {}): Observable<ApiResponse<PageResponse<Material>>> {
    return this.http.get<ApiResponse<PageResponse<Material>>>(`${environment.apiBaseUrl}/materials`, {
      params: toHttpParams({
        search: filters.search,
        status: filters.status,
        category: filters.category,
        unit: filters.unit,
        stockStatus: filters.stockStatus,
        page: filters.page ?? 0,
        size: filters.size ?? 10,
        sort: filters.sort ?? 'createdAt,desc'
      })
    });
  }

  lowStock(): Observable<ApiResponse<LowStockMaterial[]>> {
    return this.http.get<ApiResponse<LowStockMaterial[]>>(`${environment.apiBaseUrl}/materials/low-stock`);
  }

  findById(id: string): Observable<ApiResponse<Material>> {
    return this.http.get<ApiResponse<Material>>(`${environment.apiBaseUrl}/materials/${id}`);
  }

  create(request: MaterialRequest): Observable<ApiResponse<Material>> {
    return this.http.post<ApiResponse<Material>>(`${environment.apiBaseUrl}/materials`, request);
  }

  update(id: string, request: MaterialRequest): Observable<ApiResponse<Material>> {
    return this.http.put<ApiResponse<Material>>(`${environment.apiBaseUrl}/materials/${id}`, request);
  }

  updateStatus(id: string, status: MaterialStatus): Observable<ApiResponse<Material>> {
    return this.http.patch<ApiResponse<Material>>(`${environment.apiBaseUrl}/materials/${id}/status`, { status });
  }
}
