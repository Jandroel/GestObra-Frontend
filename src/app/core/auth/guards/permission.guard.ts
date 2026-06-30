import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { AuthService } from '../services/auth.service';

export const permissionGuard: CanActivateFn = (route) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const permission = route.data['permission'] as string | undefined;

  const canOpen = () => !permission || authService.hasPermission(permission);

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
