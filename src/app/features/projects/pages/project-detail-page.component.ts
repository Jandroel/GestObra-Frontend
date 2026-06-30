import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiErrorService } from '../../../core/error/api-error.service';
import { LoadingStateComponent } from '../../../shared/components/loading-state/loading-state.component';
import { MoneyCellComponent } from '../../../shared/components/money-cell/money-cell.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { ProjectWorkersPanelComponent } from '../../project-workers/components/project-workers-panel.component';
import { Project, ProjectSummary } from '../models/project.models';
import { ProjectService } from '../services/project.service';

@Component({
  selector: 'app-project-detail-page',
  standalone: true,
  imports: [CommonModule, RouterLink, PageHeaderComponent, StatusBadgeComponent, LoadingStateComponent, MoneyCellComponent, ProjectWorkersPanelComponent],
  template: `
    <section class="page-content">
      <app-loading-state *ngIf="loading" label="Loading project" />

      <ng-container *ngIf="!loading && project">
        <app-page-header [title]="project.name" eyebrow="Project detail" [description]="project.code">
          <a class="btn btn-secondary" routerLink="/projects"><i class="pi pi-arrow-left"></i>Back</a>
        </app-page-header>

        <section class="summary-grid">
          <article class="panel info-panel">
            <h2>Overview</h2>
            <dl>
              <dt>Client</dt><dd>{{ project.client.name }}</dd>
              <dt>Responsible</dt><dd>{{ project.responsibleUser?.fullName || 'Not assigned' }}</dd>
              <dt>Status</dt><dd><app-status-badge [value]="project.status" /></dd>
              <dt>Priority</dt><dd><app-status-badge [value]="project.priority" /></dd>
              <dt>Location</dt><dd>{{ project.location || 'Not set' }}</dd>
              <dt>Dates</dt><dd>{{ project.startDate }} - {{ project.endDate || 'Open' }}</dd>
            </dl>
          </article>

          <article class="panel metric-panel">
            <span>Progress</span>
            <strong>{{ project.progressPercentage }}%</strong>
            <div class="progress"><span [style.width.%]="project.progressPercentage"></span></div>
          </article>

          <article class="panel metric-panel">
            <span>Estimated budget</span>
            <strong><app-money-cell [value]="project.estimatedBudget" /></strong>
            <small>Actual cost: <app-money-cell [value]="project.actualCost" /></small>
          </article>

          <article class="panel metric-panel" *ngIf="summary">
            <span>Team</span>
            <strong>{{ summary.workerCount }}</strong>
            <small>Active workers</small>
          </article>
        </section>

        <section class="panel description" *ngIf="project.description">
          <h2>Description</h2>
          <p>{{ project.description }}</p>
        </section>

        <app-project-workers-panel [projectId]="project.id" />

        <section class="panel tabs-placeholder">
          <a class="active" [routerLink]="['/projects', project.id]">Overview</a>
          <a [routerLink]="['/projects', project.id, 'workers']">Workers</a>
          <a [routerLink]="['/projects', project.id, 'progress']">Progress</a>
          <a [routerLink]="['/projects', project.id, 'tasks']">Tasks</a>
          <a [routerLink]="['/projects', project.id, 'daily-logs']">Daily Logs</a>
          <button type="button" disabled>Materials</button>
          <a [routerLink]="['/projects', project.id, 'costs']">Costs</a>
          <a [routerLink]="['/projects', project.id, 'reports']">Reports</a>
        </section>
      </ng-container>

      <p class="field-error" *ngIf="errorMessage">{{ errorMessage }}</p>
    </section>
  `,
  styles: `
    .summary-grid {
      display: grid;
      grid-template-columns: 2fr repeat(3, minmax(170px, 1fr));
      gap: 16px;
    }

    .info-panel,
    .metric-panel,
    .description,
    .tabs-placeholder {
      padding: 18px;
    }

    h2,
    p {
      margin: 0;
    }

    h2 {
      margin-bottom: 14px;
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

    .metric-panel span,
    small {
      color: var(--color-text-muted);
      font-weight: 800;
    }

    .metric-panel strong {
      font-size: 1.8rem;
    }

    .progress {
      width: 100%;
      height: 8px;
      overflow: hidden;
      border-radius: 999px;
      background: var(--color-border);
    }

    .progress span {
      display: block;
      height: 100%;
      background: var(--color-primary);
    }

    .tabs-placeholder {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    .tabs-placeholder a,
    .tabs-placeholder button {
      min-height: 36px;
      border: 1px solid var(--color-border);
      border-radius: 8px;
      background: #ffffff;
      padding: 0 12px;
      font-weight: 800;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }

    .tabs-placeholder a.active {
      background: var(--color-primary);
      color: #ffffff;
    }

    .tabs-placeholder button:disabled {
      opacity: 0.56;
      cursor: default;
    }

    @media (max-width: 1160px) {
      .summary-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }

    @media (max-width: 720px) {
      .summary-grid {
        grid-template-columns: 1fr;
      }
    }
  `
})
export class ProjectDetailPageComponent implements OnInit {
  project: Project | null = null;
  summary: ProjectSummary | null = null;
  loading = true;
  errorMessage = '';

  constructor(
    private readonly route: ActivatedRoute,
    private readonly projectService: ProjectService,
    private readonly apiErrorService: ApiErrorService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.errorMessage = 'Project id is missing.';
      this.loading = false;
      return;
    }
    this.projectService.findById(id).subscribe({
      next: (response) => {
        this.project = response.data;
        this.loading = false;
      },
      error: (error) => {
        this.errorMessage = this.apiErrorService.message(error);
        this.loading = false;
      }
    });
    this.projectService.summary(id).subscribe({
      next: (response) => (this.summary = response.data),
      error: (error) => (this.errorMessage = this.apiErrorService.message(error))
    });
  }
}
