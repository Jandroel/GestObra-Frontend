import { Injectable } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { BehaviorSubject } from 'rxjs';
import { ApiErrorResponse } from '../auth/models/auth.models';

@Injectable({ providedIn: 'root' })
export class ApiErrorService {
  private readonly lastErrorSubject = new BehaviorSubject<HttpErrorResponse | null>(null);
  readonly lastError$ = this.lastErrorSubject.asObservable();

  setLastError(error: HttpErrorResponse): void {
    this.lastErrorSubject.next(error);
  }

  message(error: unknown): string {
    if (error instanceof HttpErrorResponse && error.error) {
      const apiError = error.error as Partial<ApiErrorResponse>;
      return apiError.message ?? 'Request failed';
    }
    return 'Unexpected error';
  }
}
