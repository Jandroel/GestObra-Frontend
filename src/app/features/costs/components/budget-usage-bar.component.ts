import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-budget-usage-bar',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="budget-bar" [class.over]="overBudget">
      <span [style.width.%]="clampedUsage"></span>
    </div>
    <small [class.over-text]="overBudget">{{ usage | number:'1.0-2' }}% used</small>
  `,
  styles: `
    :host {
      display: grid;
      gap: 6px;
      min-width: 120px;
    }

    .budget-bar {
      width: 100%;
      height: 8px;
      overflow: hidden;
      border-radius: 999px;
      background: var(--color-border);
    }

    .budget-bar span {
      display: block;
      height: 100%;
      background: var(--color-primary);
    }

    .budget-bar.over span {
      background: var(--color-error);
    }

    small {
      color: var(--color-text-muted);
      font-weight: 800;
    }

    .over-text {
      color: var(--color-error);
    }
  `
})
export class BudgetUsageBarComponent {
  @Input() usage = 0;
  @Input() overBudget = false;

  get clampedUsage(): number {
    return Math.max(0, Math.min(Number(this.usage) || 0, 100));
  }
}
