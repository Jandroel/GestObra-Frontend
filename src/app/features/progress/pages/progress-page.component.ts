import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiErrorService } from '../../../core/error/api-error.service';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { LoadingStateComponent } from '../../../shared/components/loading-state/loading-state.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { Project, ProjectStatus } from '../../projects/models/project.models';
import { ProjectService } from '../../projects/services/project.service';

@Component({
  selector: 'app-progress-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, PageHeaderComponent, StatusBadgeComponent, LoadingStateComponent, EmptyStateComponent],
  template: `
    <section class="page-content">
      <app-page-header title="Progress" eyebrow="Operations" description="Project progress entry points and current completion status." />

      <form class="filters panel" [formGroup]="filtersForm" (ngSubmit)="loadProjects()">
        <div class="form-field">
          <label>Search</label>
          <input formControlName="search" placeholder="Code, project or client">
        </div>
        <div class="form-field">
          <label>Status</label>
          <select formControlName="status">
            <option value="">All</option>
            <option *ngFor="let status of statuses" [value]="status">{{ status }}</option>
          </select>
        </div>
        <button class="btn btn-secondary" type="submit"><i class="pi pi-filter"></i>Apply</button>
      </form>

      <div class="panel table-panel">
        <app-loading-state *ngIf="loading" label="Loading progress" />
        <app-empty-state *ngIf="!loading && projects.length === 0" title="No projects found" message="Adjust filters to see project progress." />
        <div class="table-scroll" *ngIf="!loading && projects.length > 0">
          <table class="data-table">
            <thead>
              <tr>
                <th>Project</th>
                <th>Client</th>
                <th>Status</th>
                <th>Progress</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let project of projects">
                <td><a [routerLink]="['/projects', project.id]"><strong>{{ project.code }}</strong><br>{{ project.name }}</a></td>
                <td>{{ project.client.name }}</td>
                <td><app-status-badge [value]="project.status" /></td>
                <td>
                  <div class="progress-bar"><span [style.width.%]="project.progressPercentage"></span></div>
                  <small>{{ project.progressPercentage }}%</small>
                </td>
                <td class="actions">
                  <a class="btn btn-secondary" [routerLink]="['/projects', project.id, 'progress']"><i class="pi pi-camera"></i></a>
                  <a class="btn btn-secondary" [routerLink]="['/projects', project.id, 'tasks']"><i class="pi pi-list-check"></i></a>
                  <a class="btn btn-secondary" [routerLink]="['/projects', project.id, 'daily-logs']"><i class="pi pi-calendar"></i></a>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      <p class="field-error" *ngIf="errorMessage">{{ errorMessage }}</p>
    </section>
  `,
  styles: `
    .filters {
      display: grid;
      grid-template-columns: minmax(220px, 1fr) 180px auto;
      align-items: end;
      gap: 14px;
      padding: 16px;
    }

    select {
      min-height: 44px;
      border: 1px solid var(--color-border);
      border-radius: 8px;
      padding: 0 12px;
      background: #ffffff;
    }

    .table-panel {
      padding: 6px;
      overflow: hidden;
    }

    .table-scroll {
      overflow-x: auto;
    }

    .progress-bar {
      width: 160px;
      height: 8px;
      overflow: hidden;
      border-radius: 999px;
      background: var(--color-border);
    }

    .progress-bar span {
      display: block;
      height: 100%;
      background: var(--color-primary);
    }

    small {
      color: var(--color-text-muted);
      font-weight: 800;
    }

    .actions {
      display: flex;
      gap: 8px;
    }

    .actions .btn {
      width: 38px;
      min-height: 38px;
      padding: 0;
    }

    @media (max-width: 720px) {
      .filters {
        grid-template-columns: 1fr;
      }
    }
  `
})
export class ProgressPageComponent implements OnInit {
  private readonly fb = inject(FormBuilder);

  readonly statuses: ProjectStatus[] = ['PLANNED', 'IN_PROGRESS', 'PAUSED', 'COMPLETED', 'CANCELLED'];

  projects: Project[] = [];
  loading = true;
  errorMessage = '';

  readonly filtersForm = this.fb.nonNullable.group({
    search: [''],
    status: ['' as ProjectStatus | '']
  });

  constructor(
    private readonly projectService: ProjectService,
    private readonly apiErrorService: ApiErrorService
  ) {}

  ngOnInit(): void {
    this.loadProjects();
  }

  loadProjects(): void {
    this.loading = true;
    this.projectService.findAll({ ...this.filtersForm.getRawValue(), size: 20, sort: 'updatedAt,desc' }).subscribe({
      next: (response) => {
        this.projects = response.data.content;
        this.loading = false;
      },
      error: (error) => {
        this.errorMessage = this.apiErrorService.message(error);
        this.loading = false;
      }
    });
  }
}
