import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import {
  ApiResponse,
  PageResponse,
  User,
  UserCreateRequest,
  UserRolesUpdateRequest,
  UserStatusUpdateRequest,
  UserUpdateRequest
} from '../models/auth.models';

@Injectable({ providedIn: 'root' })
export class UserService {
  constructor(private readonly http: HttpClient) {}

  findAll(page = 0, size = 10): Observable<ApiResponse<PageResponse<User>>> {
    const params = new HttpParams()
      .set('page', page)
      .set('size', size)
      .set('sort', 'createdAt,desc');
    return this.http.get<ApiResponse<PageResponse<User>>>(`${environment.apiBaseUrl}/users`, { params });
  }

  create(request: UserCreateRequest): Observable<ApiResponse<User>> {
    return this.http.post<ApiResponse<User>>(`${environment.apiBaseUrl}/users`, request);
  }

  update(id: string, request: UserUpdateRequest): Observable<ApiResponse<User>> {
    return this.http.put<ApiResponse<User>>(`${environment.apiBaseUrl}/users/${id}`, request);
  }

  updateStatus(id: string, request: UserStatusUpdateRequest): Observable<ApiResponse<User>> {
    return this.http.patch<ApiResponse<User>>(`${environment.apiBaseUrl}/users/${id}/status`, request);
  }

  updateRoles(id: string, request: UserRolesUpdateRequest): Observable<ApiResponse<User>> {
    return this.http.patch<ApiResponse<User>>(`${environment.apiBaseUrl}/users/${id}/roles`, request);
  }

  disable(id: string): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${environment.apiBaseUrl}/users/${id}`);
  }
}
