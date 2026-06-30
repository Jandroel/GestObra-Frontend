import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { RoleName } from '../models/auth.models';

export const roleGuard: CanActivateFn = (route) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const roles = (route.data['roles'] ?? []) as RoleName[];

  const canOpen = () => roles.length === 0 || authService.hasAnyRole(roles);

  if (!authService.currentUserSnapshot() && authService.isAuthenticated()) {
    return authService.loadCurrentUser().pipe(
      map(() => (canOpen() ? true : router.createUrlTree(['/access-denied']))),
      catchError(() => of(router.createUrlTree(['/login'])))
    );
  }

  if (canOpen()) {
    return true;
  }

  return router.createUrlTree(['/access-denied']);
};
