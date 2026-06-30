import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { LanguageService } from '../../../core/i18n/language.service';
import { StockStatus } from '../../../features/materials/models/material.models';

@Component({
  selector: 'app-stock-badge',
  standalone: true,
  imports: [CommonModule],
  template: `
    <span class="stock-badge" [ngClass]="statusClass">
      <i class="pi" [ngClass]="icon"></i>
      {{ label }}
    </span>
  `,
  styles: `
    .stock-badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      min-height: 26px;
      border-radius: 999px;
      padding: 0 10px;
      font-size: 0.78rem;
      font-weight: 800;
      white-space: nowrap;
    }

    .stock-normal {
      background: rgba(22, 163, 74, 0.12);
      color: #166534;
    }

    .stock-low-stock {
      background: rgba(234, 179, 8, 0.16);
      color: #854d0e;
    }

    .stock-out-of-stock {
      background: rgba(220, 38, 38, 0.12);
      color: #991b1b;
    }
  `
})
export class StockBadgeComponent {
  @Input({ required: true }) value: StockStatus = 'NORMAL';

  constructor(private readonly language: LanguageService) {}

  get statusClass(): string {
    return `stock-${this.value.toLowerCase().replaceAll('_', '-')}`;
  }

  get icon(): string {
    return this.value === 'NORMAL' ? 'pi-check-circle' : this.value === 'LOW_STOCK' ? 'pi-exclamation-triangle' : 'pi-times-circle';
  }

  get label(): string {
    return this.language.status(this.value);
  }
}
