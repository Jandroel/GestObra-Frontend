import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { MoneyCellComponent } from '../../../shared/components/money-cell/money-cell.component';

export interface ReportColumn {
  key: string;
  label: string;
  type?: 'text' | 'money' | 'date' | 'number' | 'boolean';
}

@Component({
  selector: 'app-report-table',
  standalone: true,
  imports: [CommonModule, EmptyStateComponent, MoneyCellComponent],
  template: `
    <app-empty-state *ngIf="rows.length === 0" title="No report data" message="Apply filters to refresh this report." />
    <div class="table-scroll" *ngIf="rows.length > 0">
      <table class="data-table">
        <thead>
          <tr>
            <th *ngFor="let column of columns">{{ column.label }}</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let row of rows">
            <td *ngFor="let column of columns">
              <ng-container [ngSwitch]="column.type">
                <app-money-cell *ngSwitchCase="'money'" [value]="numeric(row, column.key)" />
                <span *ngSwitchCase="'date'">{{ display(row, column.key) }}</span>
                <span *ngSwitchCase="'number'">{{ numeric(row, column.key) | number:'1.0-2' }}</span>
                <span *ngSwitchCase="'boolean'" class="status-badge" [class.status-completed]="boolean(row, column.key)" [class.status-paused]="!boolean(row, column.key)">
                  {{ boolean(row, column.key) ? 'Yes' : 'No' }}
                </span>
                <span *ngSwitchDefault>{{ display(row, column.key) }}</span>
              </ng-container>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  `,
  styles: `
    .table-scroll {
      overflow-x: auto;
    }
  `
})
export class ReportTableComponent {
  @Input() columns: ReportColumn[] = [];
  @Input() rows: Record<string, unknown>[] = [];

  display(row: Record<string, unknown>, key: string): string {
    const value = row[key];
    if (value === null || value === undefined || value === '') {
      return '-';
    }
    return String(value);
  }

  numeric(row: Record<string, unknown>, key: string): number {
    return Number(row[key] ?? 0);
  }

  boolean(row: Record<string, unknown>, key: string): boolean {
    return Boolean(row[key]);
  }
}
