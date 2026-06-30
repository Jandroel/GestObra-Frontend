import { CommonModule } from '@angular/common';
import { Component, HostListener } from '@angular/core';
import { ConfirmDialogService, ConfirmDialogState } from '../../services/confirm-dialog.service';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section class="confirm-backdrop" *ngIf="confirmDialog.state$ | async as state" (click)="close(false)">
      <article class="confirm-dialog" [ngClass]="state.tone" role="dialog" aria-modal="true" [attr.aria-label]="state.title" (click)="$event.stopPropagation()">
        <div class="icon-wrap">
          <i class="pi" [ngClass]="icon(state)"></i>
        </div>
        <div class="confirm-copy">
          <h2>{{ state.title }}</h2>
          <p>{{ state.message }}</p>
        </div>
        <div class="confirm-actions">
          <button class="btn btn-secondary" type="button" (click)="close(false)">{{ state.cancelText }}</button>
          <button class="btn" [ngClass]="state.tone === 'danger' ? 'btn-danger' : 'btn-primary'" type="button" (click)="close(true)">
            {{ state.confirmText }}
          </button>
        </div>
      </article>
    </section>
  `,
  styles: `
    .confirm-backdrop {
      position: fixed;
      inset: 0;
      z-index: 1100;
      display: grid;
      place-items: center;
      padding: 24px;
      background: rgba(15, 23, 42, 0.42);
    }

    .confirm-dialog {
      display: grid;
      grid-template-columns: 44px minmax(0, 1fr);
      gap: 14px;
      width: min(460px, 100%);
      border: 1px solid var(--color-border);
      border-radius: 8px;
      padding: 18px;
      background: #ffffff;
      box-shadow: 0 24px 60px rgba(15, 23, 42, 0.24);
    }

    .icon-wrap {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 44px;
      height: 44px;
      border-radius: 8px;
      background: rgba(29, 78, 216, 0.1);
      color: var(--color-primary);
      font-size: 1.1rem;
    }

    .warning .icon-wrap {
      background: rgba(234, 179, 8, 0.16);
      color: #854d0e;
    }

    .danger .icon-wrap {
      background: rgba(220, 38, 38, 0.12);
      color: var(--color-error);
    }

    .confirm-copy {
      display: grid;
      gap: 6px;
    }

    h2,
    p {
      margin: 0;
    }

    h2 {
      font-size: 1.05rem;
    }

    p {
      color: var(--color-text-muted);
      line-height: 1.45;
    }

    .confirm-actions {
      grid-column: 1 / -1;
      display: flex;
      justify-content: flex-end;
      gap: 10px;
      margin-top: 4px;
    }

    @media (max-width: 560px) {
      .confirm-dialog {
        grid-template-columns: 1fr;
      }

      .confirm-actions {
        flex-direction: column-reverse;
      }
    }
  `
})
export class ConfirmDialogComponent {
  constructor(readonly confirmDialog: ConfirmDialogService) {}

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.close(false);
  }

  close(confirmed: boolean): void {
    this.confirmDialog.close(confirmed);
  }

  icon(state: ConfirmDialogState): string {
    return state.tone === 'danger'
      ? 'pi-trash'
      : state.tone === 'warning'
        ? 'pi-exclamation-triangle'
        : 'pi-question-circle';
  }
}
