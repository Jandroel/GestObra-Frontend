import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { ToastMessage, ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section class="toast-stack" aria-live="polite" aria-atomic="true">
      <article class="toast" *ngFor="let toast of toastService.messages$ | async" [ngClass]="toast.tone">
        <i class="pi" [ngClass]="icon(toast)"></i>
        <div>
          <strong>{{ toast.title }}</strong>
          <p *ngIf="toast.message">{{ toast.message }}</p>
        </div>
        <button type="button" (click)="toastService.dismiss(toast.id)" aria-label="Dismiss notification">
          <i class="pi pi-times"></i>
        </button>
      </article>
    </section>
  `,
  styles: `
    .toast-stack {
      position: fixed;
      top: 82px;
      right: 22px;
      z-index: 1000;
      display: grid;
      width: min(420px, calc(100vw - 32px));
      gap: 10px;
      pointer-events: none;
    }

    .toast {
      display: grid;
      grid-template-columns: 34px minmax(0, 1fr) 32px;
      align-items: start;
      gap: 12px;
      padding: 14px;
      border: 1px solid var(--color-border);
      border-left-width: 4px;
      border-radius: 8px;
      background: #ffffff;
      box-shadow: 0 16px 36px rgba(15, 23, 42, 0.16);
      pointer-events: auto;
    }

    .toast > i {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 32px;
      height: 32px;
      border-radius: 8px;
      background: var(--color-background-secondary);
      font-size: 0.95rem;
    }

    .toast.success {
      border-left-color: var(--color-success);
    }

    .toast.success > i {
      color: var(--color-success);
    }

    .toast.error {
      border-left-color: var(--color-error);
    }

    .toast.error > i {
      color: var(--color-error);
    }

    .toast.warning {
      border-left-color: var(--color-warning);
    }

    .toast.warning > i {
      color: #854d0e;
    }

    .toast.info {
      border-left-color: var(--color-info);
    }

    .toast.info > i {
      color: var(--color-info);
    }

    strong,
    p {
      margin: 0;
    }

    p {
      margin-top: 4px;
      color: var(--color-text-muted);
      font-size: 0.9rem;
      line-height: 1.35;
    }

    button {
      width: 30px;
      height: 30px;
      border: 0;
      border-radius: 8px;
      background: transparent;
      color: var(--color-text-muted);
    }

    button:hover {
      background: var(--color-background-secondary);
      color: var(--color-text);
    }

    @media (max-width: 860px) {
      .toast-stack {
        top: 74px;
        right: 16px;
        left: 16px;
        width: auto;
      }
    }
  `
})
export class ToastContainerComponent {
  constructor(readonly toastService: ToastService) {}

  icon(toast: ToastMessage): string {
    return {
      success: 'pi-check-circle',
      error: 'pi-times-circle',
      warning: 'pi-exclamation-triangle',
      info: 'pi-info-circle'
    }[toast.tone];
  }
}
