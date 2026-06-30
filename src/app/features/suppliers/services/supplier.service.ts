import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ApiResponse, PageResponse } from '../../../core/auth/models/auth.models';
import { toHttpParams } from '../../../shared/utils/http-params.util';
import { Purchase } from '../../purchases/models/purchase.models';
import { Supplier, SupplierFilters, SupplierRequest, SupplierStatus } from '../models/supplier.models';

@Injectable({ providedIn: 'root' })
export class SupplierService {
  constructor(private readonly http: HttpClient) {}

  findAll(filters: SupplierFilters = {}): Observable<ApiResponse<PageResponse<Supplier>>> {
    return this.http.get<ApiResponse<PageResponse<Supplier>>>(`${environment.apiBaseUrl}/suppliers`, {
      params: toHttpParams({
        search: filters.search,
        status: filters.status,
        page: filters.page ?? 0,
        size: filters.size ?? 10,
        sort: filters.sort ?? 'createdAt,desc'
      })
    });
  }

  findById(id: string): Observable<ApiResponse<Supplier>> {
    return this.http.get<ApiResponse<Supplier>>(`${environment.apiBaseUrl}/suppliers/${id}`);
  }

  create(request: SupplierRequest): Observable<ApiResponse<Supplier>> {
    return this.http.post<ApiResponse<Supplier>>(`${environment.apiBaseUrl}/suppliers`, request);
  }

  update(id: string, request: SupplierRequest): Observable<ApiResponse<Supplier>> {
    return this.http.put<ApiResponse<Supplier>>(`${environment.apiBaseUrl}/suppliers/${id}`, request);
  }

  updateStatus(id: string, status: SupplierStatus): Observable<ApiResponse<Supplier>> {
    return this.http.patch<ApiResponse<Supplier>>(`${environment.apiBaseUrl}/suppliers/${id}/status`, { status });
  }

  findPurchases(id: string, page = 0, size = 10): Observable<ApiResponse<PageResponse<Purchase>>> {
    return this.http.get<ApiResponse<PageResponse<Purchase>>>(`${environment.apiBaseUrl}/suppliers/${id}/purchases`, {
      params: toHttpParams({ page, size, sort: 'createdAt,desc' })
    });
  }
}
