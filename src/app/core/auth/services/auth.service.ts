import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { Router } from '@angular/router';
import { environment } from '../../../../environments/environment';
import { ApiResponse, CurrentUser, LoginRequest, LoginResponse, RoleName } from '../models/auth.models';
import { TokenStorageService } from './token-storage.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly currentUserSubject = new BehaviorSubject<CurrentUser | null>(null);
  readonly currentUser$ = this.currentUserSubject.asObservable();

  constructor(
    private readonly http: HttpClient,
    private readonly tokenStorage: TokenStorageService,
    private readonly router: Router
  ) {}

  login(request: LoginRequest): Observable<ApiResponse<LoginResponse>> {
    return this.http.post<ApiResponse<LoginResponse>>(`${environment.apiBaseUrl}/auth/login`, request).pipe(
      tap((response) => {
        this.tokenStorage.setTokens(response.data.accessToken, response.data.refreshToken);
        this.currentUserSubject.next({
          id: response.data.user.id,
          fullName: response.data.user.fullName,
          email: response.data.user.email,
          roles: response.data.user.roles,
          permissions: response.data.user.permissions
        });
      })
    );
  }

  loadCurrentUser(): Observable<ApiResponse<CurrentUser>> {
    return this.http.get<ApiResponse<CurrentUser>>(`${environment.apiBaseUrl}/auth/me`).pipe(
      tap((response) => this.currentUserSubject.next(response.data))
    );
  }

  logout(): void {
    this.tokenStorage.clear();
    this.currentUserSubject.next(null);
    void this.router.navigate(['/login']);
  }

  isAuthenticated(): boolean {
    return Boolean(this.tokenStorage.getAccessToken());
  }

  currentUserSnapshot(): CurrentUser | null {
    return this.currentUserSubject.value;
  }

  hasAnyRole(roles: RoleName[]): boolean {
    const currentUser = this.currentUserSnapshot();
    return Boolean(currentUser?.roles.some((role) => roles.includes(role)));
  }

  hasPermission(permission: string): boolean {
    const currentUser = this.currentUserSnapshot();
    return Boolean(currentUser?.permissions.includes(permission));
  }
}
