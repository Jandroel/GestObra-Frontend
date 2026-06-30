import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type ToastType = 'success' | 'info' | 'warning' | 'error';

export interface ToastNotification {
  type: ToastType;
  message: string;
}

@Injectable({ providedIn: 'root' })
export class ToastNotificationService {
  private readonly notificationsSubject = new BehaviorSubject<ToastNotification | null>(null);
  readonly notifications$ = this.notificationsSubject.asObservable();

  show(type: ToastType, message: string): void {
    this.notificationsSubject.next({ type, message });
  }

  clear(): void {
    this.notificationsSubject.next(null);
  }
}
