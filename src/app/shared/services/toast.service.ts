import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type ToastTone = 'success' | 'error' | 'warning' | 'info';

export interface ToastMessage {
  id: number;
  tone: ToastTone;
  title: string;
  message?: string;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  private nextId = 1;
  private readonly messagesSubject = new BehaviorSubject<ToastMessage[]>([]);
  readonly messages$ = this.messagesSubject.asObservable();

  success(title: string, message?: string): void {
    this.show('success', title, message);
  }

  error(title: string, message?: string): void {
    this.show('error', title, message);
  }

  warning(title: string, message?: string): void {
    this.show('warning', title, message);
  }

  info(title: string, message?: string): void {
    this.show('info', title, message);
  }

  dismiss(id: number): void {
    this.messagesSubject.next(this.messagesSubject.value.filter((message) => message.id !== id));
  }

  private show(tone: ToastTone, title: string, message?: string): void {
    const toast: ToastMessage = { id: this.nextId++, tone, title, message };
    this.messagesSubject.next([...this.messagesSubject.value, toast].slice(-4));
    window.setTimeout(() => this.dismiss(toast.id), tone === 'error' ? 7000 : 4200);
  }
}
