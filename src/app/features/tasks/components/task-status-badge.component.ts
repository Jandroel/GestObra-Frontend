import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { LanguageService } from '../../../core/i18n/language.service';
import { TaskStatus } from '../models/task.models';

@Component({
  selector: 'app-task-status-badge',
  standalone: true,
  imports: [CommonModule],
  template: '<span class="status-badge" [ngClass]="statusClass">{{ language.status(value) }}</span>'
})
export class TaskStatusBadgeComponent {
  @Input({ required: true }) value: TaskStatus = 'TODO';

  constructor(readonly language: LanguageService) {}

  get statusClass(): string {
    return `status-${this.value.toLowerCase().replaceAll('_', '-')}`;
  }
}
