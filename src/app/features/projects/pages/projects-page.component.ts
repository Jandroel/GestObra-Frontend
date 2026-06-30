import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../../core/auth/services/auth.service';
import { ApiErrorService } from '../../../core/error/api-error.service';
import { LanguageService } from '../../../core/i18n/language.service';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { LoadingStateComponent } from '../../../shared/components/loading-state/loading-state.component';
import { MoneyCellComponent } from '../../../shared/components/money-cell/money-cell.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { ConfirmDialogService } from '../../../shared/services/confirm-dialog.service';
import { ToastService } from '../../../shared/services/toast.service';
import { Client } from '../../clients/models/client.models';
import { ClientService } from '../../clients/services/client.service';
import { Project, ProjectPriority, ProjectRequest, ProjectStatus } from '../models/project.models';
import { ProjectService } from '../services/project.service';

@Component({
  selector: 'app-projects-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, PageHeaderComponent, StatusBadgeComponent, LoadingStateComponent, EmptyStateComponent, MoneyCellComponent],
  template: `
    <section class="page-content">
      <app-page-header title="Projects" eyebrow="Works" description="Construction projects, progress and responsible teams.">
        <button class="btn btn-primary" type="button" *ngIf="canManage" (click)="startCreate()"><i class="pi pi-plus"></i>New project</button>
      </app-page-header>

      <form class="filters panel" [formGroup]="filtersForm" (ngSubmit)="loadProjects()">
        <div class="form-field">
          <label>Search</label>
          <input formControlName="search" placeholder="Code, name, client or location">
        </div>
        <div class="form-field">
          <label>Status</label>
          <select formControlName="status">
            <option value="">All</option>
            <option *ngFor="let status of statuses" [value]="status">{{ language.status(status) }}</option>
          </select>
        </div>
        <div class="form-field">
          <label>Priority</label>
          <select formControlName="priority">
            <option value="">All</option>
            <option *ngFor="let priority of priorities" [value]="priority">{{ language.priority(priority) }}</option>
          </select>
        </div>
        <div class="form-field">
          <label>Client</label>
          <select formControlName="clientId">
            <option value="">All</option>
            <option *ngFor="let client of clients" [value]="client.id">{{ client.name }}</option>
          </select>
        </div>
        <button class="btn btn-secondary" type="submit"><i class="pi pi-filter"></i>Apply</button>
      </form>

      <form class="panel editor" *ngIf="canManage && editorOpen" [formGroup]="projectForm" (ngSubmit)="saveProject()">
        <div class="editor-head">
          <h2>{{ editingProject ? 'Edit project' : 'Create project' }}</h2>
          <button class="btn btn-secondary" type="button" (click)="closeEditor()">Cancel</button>
        </div>
        <div class="form-grid">
          <div class="form-field">
            <label>Code</label>
            <input formControlName="code">
          </div>
          <div class="form-field">
            <label>Name</label>
            <input formControlName="name">
          </div>
          <div class="form-field">
            <label>Client</label>
            <select formControlName="clientId">
              <option value="">Select client</option>
              <option *ngFor="let client of activeClients" [value]="client.id">{{ client.name }}</option>
            </select>
          </div>
          <div class="form-field">
            <label>Location</label>
            <input formControlName="location">
          </div>
          <div class="form-field">
            <label>Start date</label>
            <input type="date" formControlName="startDate">
          </div>
          <div class="form-field">
            <label>End date</label>
            <input type="date" formControlName="endDate">
          </div>
          <div class="form-field">
            <label>Budget</label>
            <input type="number" min="0" formControlName="estimatedBudget">
          </div>
          <div class="form-field">
            <label>Progress</label>
            <input type="number" min="0" max="100" formControlName="progressPercentage">
          </div>
          <div class="form-field">
            <label>Status</label>
            <select formControlName="status">
              <option *ngFor="let status of statuses" [value]="status">{{ language.status(status) }}</option>
            </select>
          </div>
          <div class="form-field">
            <label>Priority</label>
            <select formControlName="priority">
              <option *ngFor="let priority of priorities" [value]="priority">{{ language.priority(priority) }}</option>
            </select>
          </div>
          <div class="form-field wide">
            <label>Description</label>
            <input formControlName="description">
          </div>
        </div>
        <p class="field-error" *ngIf="errorMessage">{{ errorMessage }}</p>
        <button class="btn btn-primary" type="submit" [disabled]="saving"><i class="pi pi-save"></i>Save project</button>
      </form>

      <div class="panel table-panel">
        <app-loading-state *ngIf="loading" label="Loading projects" />
        <p class="field-error list-error" *ngIf="errorMessage && !editorOpen">{{ errorMessage }}</p>
        <app-empty-state *ngIf="!loading && !errorMessage && projects.length === 0" title="No projects found" message="Create or adjust filters to see project records." />
        <div class="table-scroll" *ngIf="!loading && projects.length > 0">
          <table class="data-table">
            <thead>
              <tr>
                <th>Project</th>
                <th>Client</th>
                <th>Status</th>
                <th>Priority</th>
                <th>Progress</th>
                <th>Budget</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let project of projects">
                <td><a [routerLink]="['/projects', project.id]"><strong>{{ project.code }}</strong><br>{{ project.name }}</a></td>
                <td>{{ project.client.name }}</td>
                <td>
                  <div class="status-cell">
                    <app-status-badge [value]="project.status" />
                    <select
                      class="status-select"
                      *ngIf="canManage && canChangeStatus(project)"
                      [value]="project.status"
                      (change)="onStatusChange(project, $event)"
                    >
                      <option *ngFor="let status of statusOptions(project)" [value]="status" [selected]="status === project.status">{{ language.status(status) }}</option>
                    </select>
                  </div>
                </td>
                <td><span class="status-badge" [ngClass]="'status-' + project.priority.toLowerCase()">{{ language.priority(project.priority) }}</span></td>
                <td>
                  <div class="progress"><span [style.width.%]="project.progressPercentage"></span></div>
                  <small>{{ project.progressPercentage }}%</small>
                </td>
                <td><app-money-cell [value]="project.estimatedBudget" /></td>
                <td class="actions">
                  <a class="btn btn-secondary" [routerLink]="['/projects', project.id]"><i class="pi pi-eye"></i></a>
                  <button class="btn btn-secondary" type="button" *ngIf="canManage" (click)="startEdit(project)"><i class="pi pi-pencil"></i></button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>
  `,
  styles: `
    .filters {
      display: grid;
      grid-template-columns: minmax(260px, 1fr) repeat(3, minmax(150px, 180px)) auto;
      align-items: end;
      gap: 14px;
      padding: 16px;
    }

    .editor {
      display: grid;
      gap: 16px;
      padding: 18px;
    }

    .editor-head {
      display: flex;
      justify-content: space-between;
      gap: 12px;
    }

    h2 {
      margin: 0;
      font-size: 1.05rem;
    }

    .form-grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 14px;
    }

    .wide {
      grid-column: span 4;
    }

    select {
      width: 100%;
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

    .list-error {
      margin: 12px 14px;
    }

    .status-cell {
      display: grid;
      gap: 8px;
      justify-items: start;
      min-width: 150px;
    }

    .status-select {
      width: 150px;
      min-height: 34px;
      padding: 0 8px;
      font-size: 0.86rem;
    }

    .progress {
      width: 140px;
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

    @media (max-width: 1120px) {
      .filters,
      .form-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }

      .wide {
        grid-column: span 2;
      }
    }

    @media (max-width: 680px) {
      .filters,
      .form-grid {
        grid-template-columns: 1fr;
      }

      .wide {
        grid-column: auto;
      }
    }
  `
})
export class ProjectsPageComponent implements OnInit {
  private readonly fb = inject(FormBuilder);

  readonly statuses: ProjectStatus[] = ['PLANNED', 'IN_PROGRESS', 'PAUSED', 'COMPLETED', 'CANCELLED'];
  readonly priorities: ProjectPriority[] = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];

  projects: Project[] = [];
  clients: Client[] = [];
  loading = true;
  saving = false;
  editorOpen = false;
  editingProject: Project | null = null;
  errorMessage = '';

  readonly filtersForm = this.fb.nonNullable.group({
    search: [''],
    status: ['' as ProjectStatus | ''],
    priority: ['' as ProjectPriority | ''],
    clientId: ['']
  });

  readonly projectForm = this.fb.nonNullable.group({
    code: ['', Validators.required],
    name: ['', Validators.required],
    description: [''],
    location: [''],
    clientId: ['', Validators.required],
    startDate: [new Date().toISOString().slice(0, 10), Validators.required],
    endDate: [''],
    estimatedBudget: [0, [Validators.required, Validators.min(0)]],
    progressPercentage: [0, [Validators.required, Validators.min(0), Validators.max(100)]],
    status: ['PLANNED' as ProjectStatus],
    priority: ['MEDIUM' as ProjectPriority]
  });

  constructor(
    private readonly projectService: ProjectService,
    private readonly clientService: ClientService,
    private readonly authService: AuthService,
    private readonly apiErrorService: ApiErrorService,
    readonly language: LanguageService,
    private readonly confirmDialog: ConfirmDialogService,
    private readonly toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.loadClients();
    this.loadProjects();
  }

  get canManage(): boolean {
    return this.authService.hasAnyRole(['ADMIN', 'MANAGER']);
  }

  get activeClients(): Client[] {
    return this.clients.filter((client) => client.status === 'ACTIVE');
  }

  loadClients(): void {
    this.clientService.findAll({ size: 100, status: 'ACTIVE' }).subscribe({
      next: (response) => (this.clients = response.data.content),
      error: (error) => (this.errorMessage = this.apiErrorService.message(error))
    });
  }

  loadProjects(): void {
    this.loading = true;
    this.errorMessage = '';
    this.projectService.findAll(this.filtersForm.getRawValue()).subscribe({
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

  startCreate(): void {
    this.editingProject = null;
    this.projectForm.reset({
      code: '',
      name: '',
      description: '',
      location: '',
      clientId: '',
      startDate: new Date().toISOString().slice(0, 10),
      endDate: '',
      estimatedBudget: 0,
      progressPercentage: 0,
      status: 'PLANNED',
      priority: 'MEDIUM'
    });
    this.editorOpen = true;
  }

  startEdit(project: Project): void {
    this.editingProject = project;
    this.projectForm.reset({
      code: project.code,
      name: project.name,
      description: project.description ?? '',
      location: project.location ?? '',
      clientId: project.client.id,
      startDate: project.startDate,
      endDate: project.endDate ?? '',
      estimatedBudget: project.estimatedBudget,
      progressPercentage: project.progressPercentage,
      status: project.status,
      priority: project.priority
    });
    this.editorOpen = true;
  }

  closeEditor(): void {
    this.editorOpen = false;
    this.editingProject = null;
    this.errorMessage = '';
  }

  canChangeStatus(project: Project): boolean {
    return project.status !== 'COMPLETED' && project.status !== 'CANCELLED';
  }

  statusOptions(project: Project): ProjectStatus[] {
    const options: ProjectStatus[] = ['PLANNED', 'IN_PROGRESS', 'PAUSED', 'CANCELLED'];
    if (Number(project.progressPercentage) === 100) {
      options.splice(3, 0, 'COMPLETED');
    }
    return [...new Set([project.status, ...options])];
  }

  async onStatusChange(project: Project, event: Event): Promise<void> {
    const status = (event.target as HTMLSelectElement).value as ProjectStatus;
    if (status === project.status) {
      return;
    }
    if (status === 'CANCELLED') {
      const confirmed = await this.confirmDialog.confirm({
        title: 'Cancel project',
        message: `Project ${project.code} will be marked as cancelled. This prevents new operational changes.`,
        confirmText: 'Cancel project',
        tone: 'danger'
      });
      if (!confirmed) {
        (event.target as HTMLSelectElement).value = project.status;
        return;
      }
    }
    this.errorMessage = '';
    this.projectService.updateStatus(project.id, status).subscribe({
      next: () => {
        this.toastService.success('Project status updated', `${project.code} is now ${this.language.status(status)}.`);
        this.loadProjects();
      },
      error: (error) => {
        this.errorMessage = this.apiErrorService.message(error);
        (event.target as HTMLSelectElement).value = project.status;
      }
    });
  }

  saveProject(): void {
    if (this.projectForm.invalid) {
      this.projectForm.markAllAsTouched();
      return;
    }
    const value = this.projectForm.getRawValue();
    if (value.endDate && value.endDate < value.startDate) {
      this.errorMessage = 'End date cannot be before start date.';
      return;
    }
    const request: ProjectRequest = {
      ...value,
      endDate: value.endDate || null,
      responsibleUserId: null,
      estimatedBudget: Number(value.estimatedBudget),
      progressPercentage: Number(value.progressPercentage)
    };
    const call = this.editingProject
      ? this.projectService.update(this.editingProject.id, request)
      : this.projectService.create(request);
    const wasEditing = Boolean(this.editingProject);
    this.saving = true;
    call.pipe(finalize(() => (this.saving = false))).subscribe({
      next: () => {
        this.closeEditor();
        this.toastService.success(wasEditing ? 'Project updated' : 'Project created');
        this.loadProjects();
      },
      error: (error) => (this.errorMessage = this.apiErrorService.message(error))
    });
  }
}
