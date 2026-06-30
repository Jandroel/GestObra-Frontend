import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { LanguageService } from '../../../core/i18n/language.service';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  imports: [CommonModule],
  template: '<span class="status-badge" [ngClass]="statusClass">{{ language.status(value) }}</span>'
})
export class StatusBadgeComponent {
  @Input({ required: true }) value = '';

  constructor(readonly language: LanguageService) {}

  get statusClass(): string {
    return `status-${this.value.toLowerCase().replaceAll('_', '-')}`;
  }
}
