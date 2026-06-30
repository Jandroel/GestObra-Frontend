import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ApiResponse, Permission, Role } from '../models/auth.models';

@Injectable({ providedIn: 'root' })
export class RoleService {
  constructor(private readonly http: HttpClient) {}

  findAll(): Observable<ApiResponse<Role[]>> {
    return this.http.get<ApiResponse<Role[]>>(`${environment.apiBaseUrl}/roles`);
  }

  findPermissions(): Observable<ApiResponse<Permission[]>> {
    return this.http.get<ApiResponse<Permission[]>>(`${environment.apiBaseUrl}/permissions`);
  }

  updateRolePermissions(roleId: string, permissionIds: string[]): Observable<ApiResponse<Role>> {
    return this.http.patch<ApiResponse<Role>>(`${environment.apiBaseUrl}/roles/${roleId}/permissions`, { permissionIds });
  }
}
