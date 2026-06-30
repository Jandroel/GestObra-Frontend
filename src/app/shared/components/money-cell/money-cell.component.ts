import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-money-cell',
  standalone: true,
  template: '<span class="money">{{ formattedValue }}</span>',
  styles: `
    .money {
      font-weight: 800;
      color: var(--color-text);
    }
  `
})
export class MoneyCellComponent {
  @Input() value = 0;

  get formattedValue(): string {
    return `S/ ${new Intl.NumberFormat('es-PE', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(Number(this.value || 0))}`;
  }
}
