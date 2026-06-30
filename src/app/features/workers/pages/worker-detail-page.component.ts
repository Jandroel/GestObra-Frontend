import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiErrorService } from '../../../core/error/api-error.service';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { LoadingStateComponent } from '../../../shared/components/loading-state/loading-state.component';
import { MoneyCellComponent } from '../../../shared/components/money-cell/money-cell.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { WorkerProjectHistory } from '../../project-workers/models/project-worker.models';
import { Worker } from '../models/worker.models';
import { WorkerService } from '../services/worker.service';

@Component({
  selector: 'app-worker-detail-page',
  standalone: true,
  imports: [CommonModule, RouterLink, PageHeaderComponent, StatusBadgeComponent, LoadingStateComponent, EmptyStateComponent, MoneyCellComponent],
  template: `
    <section class="page-content">
      <app-loading-state *ngIf="loading" label="Loading worker" />

      <ng-container *ngIf="!loading && worker">
        <app-page-header [title]="worker.fullName" eyebrow="Worker detail" [description]="worker.trade">
          <a class="btn btn-secondary" routerLink="/workers"><i class="pi pi-arrow-left"></i>Back</a>
        </app-page-header>

        <section class="detail-grid">
          <article class="panel info-panel">
            <h2>Profile</h2>
            <dl>
              <dt>Document</dt><dd>{{ worker.documentNumber }}</dd>
              <dt>Email</dt><dd>{{ worker.email || 'Not set' }}</dd>
              <dt>Phone</dt><dd>{{ worker.phone || 'Not set' }}</dd>
              <dt>Daily rate</dt><dd><app-money-cell [value]="worker.dailyRate" /></dd>
              <dt>Status</dt><dd><app-status-badge [value]="worker.status" /></dd>
            </dl>
          </article>
          <article class="panel metric-panel">
            <span>Active projects</span>
            <strong>{{ worker.currentProjectCount }}</strong>
          </article>
        </section>

        <section class="panel table-panel">
          <h2>Project history</h2>
          <app-empty-state *ngIf="history.length === 0" title="No project history" message="Assignments will appear here when this worker joins projects." />
          <div class="table-scroll" *ngIf="history.length > 0">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Project</th>
                  <th>Role</th>
                  <th>Dates</th>
                  <th>Rate</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let item of history">
                  <td><a [routerLink]="['/projects', item.project.id]">{{ item.project.code }} - {{ item.project.name }}</a></td>
                  <td>{{ item.roleOnProject }}</td>
                  <td>{{ item.startDate }} - {{ item.endDate || 'Active' }}</td>
                  <td><app-money-cell [value]="item.agreedDailyRate" /></td>
                  <td><app-status-badge [value]="item.status" /></td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </ng-container>

      <p class="field-error" *ngIf="errorMessage">{{ errorMessage }}</p>
    </section>
  `,
  styles: `
    .detail-grid {
      display: grid;
      grid-template-columns: 2fr 1fr;
      gap: 16px;
    }

    .info-panel,
    .metric-panel,
    .table-panel {
      padding: 18px;
    }

    h2 {
      margin: 0 0 14px;
      font-size: 1rem;
    }

    dl {
      display: grid;
      grid-template-columns: 120px 1fr;
      gap: 10px;
      margin: 0;
    }

    dt {
      color: var(--color-text-muted);
      font-weight: 800;
    }

    dd {
      margin: 0;
    }

    .metric-panel {
      display: grid;
      align-content: center;
      gap: 8px;
    }

    .metric-panel span {
      color: var(--color-text-muted);
      font-weight: 800;
    }

    .metric-panel strong {
      font-size: 2rem;
    }

    .table-scroll {
      overflow-x: auto;
    }

    @media (max-width: 820px) {
      .detail-grid {
        grid-template-columns: 1fr;
      }
    }
  `
})
export class WorkerDetailPageComponent implements OnInit {
  worker: Worker | null = null;
  history: WorkerProjectHistory[] = [];
  loading = true;
  errorMessage = '';

  constructor(
    private readonly route: ActivatedRoute,
    private readonly workerService: WorkerService,
    private readonly apiErrorService: ApiErrorService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.errorMessage = 'Worker id is missing.';
      this.loading = false;
      return;
    }
    this.workerService.findById(id).subscribe({
      next: (response) => {
        this.worker = response.data;
        this.loading = false;
      },
      error: (error) => {
        this.errorMessage = this.apiErrorService.message(error);
        this.loading = false;
      }
    });
    this.workerService.findProjects(id).subscribe({
      next: (response) => (this.history = response.data.content),
      error: (error) => (this.errorMessage = this.apiErrorService.message(error))
    });
  }
}
