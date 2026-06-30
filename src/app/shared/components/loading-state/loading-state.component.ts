import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-loading-state',
  standalone: true,
  template: `
    <div class="loading-state">
      <span class="spinner"></span>
      <span>{{ label }}</span>
    </div>
  `,
  styles: `
    .loading-state {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      color: var(--color-text-muted);
      font-weight: 700;
    }

    .spinner {
      width: 18px;
      height: 18px;
      border: 3px solid var(--color-border);
      border-top-color: var(--color-primary);
      border-radius: 999px;
      animation: spin 0.8s linear infinite;
    }

    @keyframes spin {
      to {
        transform: rotate(360deg);
      }
    }
  `
})
export class LoadingStateComponent {
  @Input() label = 'Loading';
}
