import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { LanguageService } from '../../../core/i18n/language.service';
import { TaskPriority } from '../models/task.models';

@Component({
  selector: 'app-task-priority-badge',
  standalone: true,
  imports: [CommonModule],
  template: '<span class="status-badge" [ngClass]="priorityClass">{{ language.priority(value) }}</span>'
})
export class TaskPriorityBadgeComponent {
  @Input({ required: true }) value: TaskPriority = 'MEDIUM';

  constructor(readonly language: LanguageService) {}

  get priorityClass(): string {
    return `status-${this.value.toLowerCase()}`;
  }
}
