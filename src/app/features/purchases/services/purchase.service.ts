import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ApiResponse, PageResponse } from '../../../core/auth/models/auth.models';
import { toHttpParams } from '../../../shared/utils/http-params.util';
import { Purchase, PurchaseFilters, PurchaseReceiveRequest, PurchaseRequest, PurchaseStatus } from '../models/purchase.models';

@Injectable({ providedIn: 'root' })
export class PurchaseService {
  constructor(private readonly http: HttpClient) {}

  findAll(filters: PurchaseFilters = {}): Observable<ApiResponse<PageResponse<Purchase>>> {
    return this.http.get<ApiResponse<PageResponse<Purchase>>>(`${environment.apiBaseUrl}/purchases`, {
      params: toHttpParams({
        search: filters.search,
        status: filters.status,
        supplierId: filters.supplierId,
        projectId: filters.projectId,
        dateFrom: filters.dateFrom,
        dateTo: filters.dateTo,
        page: filters.page ?? 0,
        size: filters.size ?? 10,
        sort: filters.sort ?? 'createdAt,desc'
      })
    });
  }

  findById(id: string): Observable<ApiResponse<Purchase>> {
    return this.http.get<ApiResponse<Purchase>>(`${environment.apiBaseUrl}/purchases/${id}`);
  }

  create(request: PurchaseRequest): Observable<ApiResponse<Purchase>> {
    return this.http.post<ApiResponse<Purchase>>(`${environment.apiBaseUrl}/purchases`, request);
  }

  update(id: string, request: PurchaseRequest): Observable<ApiResponse<Purchase>> {
    return this.http.put<ApiResponse<Purchase>>(`${environment.apiBaseUrl}/purchases/${id}`, request);
  }

  updateStatus(id: string, status: PurchaseStatus): Observable<ApiResponse<Purchase>> {
    return this.http.patch<ApiResponse<Purchase>>(`${environment.apiBaseUrl}/purchases/${id}/status`, { status });
  }

  receive(id: string, request: PurchaseReceiveRequest = {}): Observable<ApiResponse<Purchase>> {
    return this.http.patch<ApiResponse<Purchase>>(`${environment.apiBaseUrl}/purchases/${id}/receive`, request);
  }

  cancel(id: string): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${environment.apiBaseUrl}/purchases/${id}`);
  }
}
