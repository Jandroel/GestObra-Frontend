import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  template: `
    <div class="empty-state">
      <i class="pi pi-inbox"></i>
      <h2>{{ title }}</h2>
      <p>{{ message }}</p>
    </div>
  `,
  styles: `
    .empty-state {
      display: grid;
      justify-items: center;
      gap: 8px;
      padding: 42px 20px;
      color: var(--color-text-muted);
      text-align: center;
    }

    i {
      color: var(--color-primary);
      font-size: 1.5rem;
    }

    h2 {
      margin: 0;
      color: var(--color-text);
      font-size: 1rem;
    }

    p {
      max-width: 420px;
      margin: 0;
    }
  `
})
export class EmptyStateComponent {
  @Input() title = 'No records';
  @Input() message = 'There is no data to display.';
}
