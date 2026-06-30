import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { ApiErrorService } from '../../error/api-error.service';
import { ToastService } from '../../../shared/services/toast.service';

export const errorInterceptor: HttpInterceptorFn = (request, next) => {
  const authService = inject(AuthService);
  const apiErrorService = inject(ApiErrorService);
  const toastService = inject(ToastService);

  return next(request).pipe(
    catchError((error: HttpErrorResponse) => {
      apiErrorService.setLastError(error);
      if (error.status === 401) {
        authService.logout();
      } else if (!request.url.includes('/auth/login')) {
        toastService.error(apiErrorService.message(error));
      }
      return throwError(() => error);
    })
  );
};
