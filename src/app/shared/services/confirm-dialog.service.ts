import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type ConfirmTone = 'default' | 'danger' | 'warning';

export interface ConfirmDialogOptions {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  tone?: ConfirmTone;
}

export interface ConfirmDialogState extends Required<ConfirmDialogOptions> {
  resolve: (confirmed: boolean) => void;
}

@Injectable({ providedIn: 'root' })
export class ConfirmDialogService {
  private readonly stateSubject = new BehaviorSubject<ConfirmDialogState | null>(null);
  readonly state$ = this.stateSubject.asObservable();

  confirm(options: ConfirmDialogOptions): Promise<boolean> {
    return new Promise((resolve) => {
      this.stateSubject.next({
        title: options.title,
        message: options.message,
        confirmText: options.confirmText ?? 'Confirm',
        cancelText: options.cancelText ?? 'Cancel',
        tone: options.tone ?? 'default',
        resolve
      });
    });
  }

  close(confirmed: boolean): void {
    const state = this.stateSubject.value;
    if (!state) {
      return;
    }
    state.resolve(confirmed);
    this.stateSubject.next(null);
  }
}
