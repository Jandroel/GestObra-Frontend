import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { finalize, forkJoin, of } from 'rxjs';
import { RoleName } from '../../../core/auth/models/auth.models';
import { AuthService } from '../../../core/auth/services/auth.service';
import { ApiErrorService } from '../../../core/error/api-error.service';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { LoadingStateComponent } from '../../../shared/components/loading-state/loading-state.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { ConfirmDialogService } from '../../../shared/services/confirm-dialog.service';
import { ToastService } from '../../../shared/services/toast.service';
import { Project } from '../../projects/models/project.models';
import { ProjectService } from '../../projects/services/project.service';
import { WeatherBadgeComponent } from '../components/weather-badge.component';
import { DailyLog, DailyLogRequest, WeatherType } from '../models/daily-log.models';
import { DailyLogService } from '../services/daily-log.service';

@Component({
  selector: 'app-daily-logs-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, PageHeaderComponent, LoadingStateComponent, EmptyStateComponent, WeatherBadgeComponent],
  template: `
    <section class="page-content">
      <app-page-header [title]="project ? 'Project daily logs' : 'Daily Logs'" eyebrow="Operations" [description]="project ? project.name : 'Daily site records, weather and activities.'">
        <a class="btn btn-secondary" *ngIf="project" [routerLink]="['/projects', project.id]"><i class="pi pi-arrow-left"></i>Back</a>
        <button class="btn btn-primary" type="button" *ngIf="canManage" (click)="startCreate()"><i class="pi pi-plus"></i>New daily log</button>
      </app-page-header>

      <form class="filters panel" [formGroup]="filtersForm" (ngSubmit)="loadLogs()">
        <div class="form-field">
          <label>Search</label>
          <input formControlName="search" placeholder="Summary, activity or issue">
        </div>
        <div class="form-field" *ngIf="!projectId">
          <label>Project</label>
          <select formControlName="projectId">
            <option value="">All</option>
            <option *ngFor="let item of projects" [value]="item.id">{{ item.code }}</option>
          </select>
        </div>
        <div class="form-field">
          <label>Weather</label>
          <select formControlName="weather">
            <option value="">All</option>
            <option *ngFor="let item of weatherTypes" [value]="item">{{ item }}</option>
          </select>
        </div>
        <div class="form-field">
          <label>From</label>
          <input type="date" formControlName="dateFrom">
        </div>
        <div class="form-field">
          <label>To</label>
          <input type="date" formControlName="dateTo">
        </div>
        <button class="btn btn-secondary" type="submit"><i class="pi pi-filter"></i>Apply</button>
      </form>

      <form class="panel editor" *ngIf="canManage && editorOpen" [formGroup]="logForm" (ngSubmit)="saveLog()">
        <div class="editor-head">
          <h2>{{ editingLog ? 'Edit daily log' : 'Create daily log' }}</h2>
          <button class="btn btn-secondary" type="button" (click)="closeEditor()">Cancel</button>
        </div>
        <div class="form-grid">
          <div class="form-field" *ngIf="!projectId">
            <label>Project</label>
            <select formControlName="projectId">
              <option value="">Select project</option>
              <option *ngFor="let item of projects" [value]="item.id">{{ item.code }} · {{ item.name }}</option>
            </select>
            <span class="field-error" *ngIf="logForm.controls.projectId.touched && logForm.controls.projectId.invalid">Project is required.</span>
          </div>
          <div class="form-field">
            <label>Log date</label>
            <input type="date" formControlName="logDate">
            <span class="field-error" *ngIf="logForm.controls.logDate.touched && logForm.controls.logDate.invalid">Date is required.</span>
          </div>
          <div class="form-field">
            <label>Weather</label>
            <select formControlName="weather">
              <option *ngFor="let item of weatherTypes" [value]="item">{{ item }}</option>
            </select>
          </div>
          <div class="form-field">
            <label>Workers</label>
            <input type="number" min="0" formControlName="workerCount">
            <span class="field-error" *ngIf="logForm.controls.workerCount.touched && logForm.controls.workerCount.invalid">Worker count cannot be negative.</span>
          </div>
          <div class="form-field wide">
            <label>Summary</label>
            <textarea rows="3" formControlName="summary"></textarea>
          </div>
          <div class="form-field wide">
            <label>Activities</label>
            <textarea rows="4" formControlName="activities"></textarea>
          </div>
          <div class="form-field wide">
            <label>Issues</label>
            <textarea rows="3" formControlName="issues"></textarea>
          </div>
          <div class="form-field wide">
            <label>Materials used</label>
            <textarea rows="2" formControlName="materialsUsed"></textarea>
          </div>
          <div class="form-field wide">
            <label>Observations</label>
            <textarea rows="2" formControlName="observations"></textarea>
          </div>
        </div>
        <p class="field-error" *ngIf="errorMessage">{{ errorMessage }}</p>
        <button class="btn btn-primary" type="submit" [disabled]="saving"><i class="pi" [ngClass]="saving ? 'pi-spin pi-spinner' : 'pi-save'"></i>Save daily log</button>
      </form>

      <div class="panel log-list">
        <app-loading-state *ngIf="loading" label="Loading daily logs" />
        <app-empty-state *ngIf="!loading && logs.length === 0" title="No daily logs found" message="Create or adjust filters to see site records." />
        <article class="log-item" *ngFor="let log of logs">
          <div class="date-box">
            <strong>{{ log.logDate | date:'MMM d' }}</strong>
            <span>{{ log.logDate | date:'yyyy' }}</span>
          </div>
          <div class="log-body">
            <header>
              <div>
                <a [routerLink]="['/projects', log.project.id]"><strong>{{ log.project.code }}</strong> · {{ log.project.name }}</a>
                <small>{{ log.createdBy?.fullName || 'System' }} · {{ log.workerCount }} workers</small>
              </div>
              <app-weather-badge [value]="log.weather" />
            </header>
            <p *ngIf="log.summary">{{ log.summary }}</p>
            <dl>
              <ng-container *ngIf="log.activities"><dt>Activities</dt><dd>{{ log.activities }}</dd></ng-container>
              <ng-container *ngIf="log.issues"><dt>Issues</dt><dd>{{ log.issues }}</dd></ng-container>
              <ng-container *ngIf="log.materialsUsed"><dt>Materials</dt><dd>{{ log.materialsUsed }}</dd></ng-container>
              <ng-container *ngIf="log.observations"><dt>Observations</dt><dd>{{ log.observations }}</dd></ng-container>
            </dl>
            <div class="actions" *ngIf="canManage || canDelete">
              <button class="btn btn-secondary" type="button" *ngIf="canManage" (click)="startEdit(log)"><i class="pi pi-pencil"></i></button>
              <button class="btn btn-danger" type="button" *ngIf="canDelete" (click)="deleteLog(log)"><i class="pi pi-trash"></i></button>
            </div>
          </div>
        </article>
      </div>
    </section>
  `,
  styles: `
    .filters {
      display: grid;
      grid-template-columns: minmax(220px, 1fr) repeat(4, minmax(150px, 180px)) auto;
      align-items: end;
      gap: 14px;
      padding: 16px;
    }

    .editor {
      display: grid;
      gap: 16px;
      padding: 18px;
    }

    .editor-head,
    .log-body header {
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

    select,
    textarea {
      width: 100%;
      border: 1px solid var(--color-border);
      border-radius: 8px;
      padding: 10px 12px;
      background: #ffffff;
      resize: vertical;
    }

    select {
      min-height: 44px;
    }

    .log-list {
      display: grid;
      gap: 0;
      overflow: hidden;
    }

    .log-item {
      display: grid;
      grid-template-columns: 88px minmax(0, 1fr);
      gap: 14px;
      padding: 16px;
      border-bottom: 1px solid var(--color-border);
      background: #ffffff;
    }

    .date-box {
      display: grid;
      align-content: center;
      justify-items: center;
      height: 76px;
      border-radius: 8px;
      background: #111827;
      color: #ffffff;
      text-transform: uppercase;
    }

    .date-box span,
    small {
      color: var(--color-text-muted);
      font-weight: 800;
    }

    .date-box span {
      color: #cbd5e1;
    }

    .log-body {
      display: grid;
      gap: 10px;
      min-width: 0;
    }

    .log-body p,
    dl,
    dd {
      margin: 0;
    }

    dl {
      display: grid;
      gap: 8px;
    }

    dt {
      color: var(--color-text-muted);
      font-weight: 900;
    }

    dd {
      line-height: 1.45;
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

    @media (max-width: 720px) {
      .filters,
      .form-grid,
      .log-item {
        grid-template-columns: 1fr;
      }

      .wide {
        grid-column: auto;
      }
    }
  `
})
export class DailyLogsPageComponent implements OnInit {
  private readonly fb = inject(FormBuilder);

  readonly weatherTypes: WeatherType[] = ['SUNNY', 'CLOUDY', 'RAINY', 'WINDY', 'FOGGY', 'OTHER'];

  projectId = '';
  project: Project | null = null;
  projects: Project[] = [];
  logs: DailyLog[] = [];
  loading = true;
  saving = false;
  editorOpen = false;
  editingLog: DailyLog | null = null;
  errorMessage = '';

  readonly filtersForm = this.fb.nonNullable.group({
    search: [''],
    projectId: [''],
    weather: ['' as WeatherType | ''],
    dateFrom: [''],
    dateTo: ['']
  });

  readonly logForm = this.fb.nonNullable.group({
    projectId: ['', Validators.required],
    logDate: [new Date().toISOString().slice(0, 10), Validators.required],
    weather: ['SUNNY' as WeatherType, Validators.required],
    summary: [''],
    workerCount: [0, [Validators.required, Validators.min(0)]],
    activities: [''],
    issues: [''],
    materialsUsed: [''],
    observations: ['']
  });

  constructor(
    private readonly route: ActivatedRoute,
    private readonly dailyLogService: DailyLogService,
    private readonly projectService: ProjectService,
    private readonly authService: AuthService,
    private readonly apiErrorService: ApiErrorService,
    private readonly confirmDialog: ConfirmDialogService,
    private readonly toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.projectId = this.route.snapshot.paramMap.get('id') ?? '';
    this.loadLookups();
    this.loadLogs();
  }

  get canManage(): boolean {
    return this.hasAnyRole(['ADMIN', 'SUPERVISOR']);
  }

  get canDelete(): boolean {
    return this.hasAnyRole(['ADMIN']);
  }

  loadLookups(): void {
    forkJoin({
      projects: this.projectId ? of(null) : this.projectService.findAll({ size: 100, sort: 'name,asc' }),
      project: this.projectId ? this.projectService.findById(this.projectId) : of(null)
    }).subscribe({
      next: ({ projects, project }) => {
        this.projects = projects?.data.content ?? [];
        this.project = project?.data ?? null;
      },
      error: (error) => (this.errorMessage = this.apiErrorService.message(error))
    });
  }

  loadLogs(): void {
    this.loading = true;
    const filters = this.filtersForm.getRawValue();
    const call = this.projectId
      ? this.dailyLogService.byProject(this.projectId, filters)
      : this.dailyLogService.findAll(filters);
    call.subscribe({
      next: (response) => {
        this.logs = response.data.content;
        this.loading = false;
      },
      error: (error) => {
        this.errorMessage = this.apiErrorService.message(error);
        this.loading = false;
      }
    });
  }

  startCreate(): void {
    this.editingLog = null;
    this.logForm.reset({
      projectId: this.projectId,
      logDate: new Date().toISOString().slice(0, 10),
      weather: 'SUNNY',
      summary: '',
      workerCount: 0,
      activities: '',
      issues: '',
      materialsUsed: '',
      observations: ''
    });
    this.errorMessage = '';
    this.editorOpen = true;
  }

  startEdit(log: DailyLog): void {
    this.editingLog = log;
    this.logForm.reset({
      projectId: log.project.id,
      logDate: log.logDate,
      weather: log.weather,
      summary: log.summary ?? '',
      workerCount: log.workerCount,
      activities: log.activities ?? '',
      issues: log.issues ?? '',
      materialsUsed: log.materialsUsed ?? '',
      observations: log.observations ?? ''
    });
    this.errorMessage = '';
    this.editorOpen = true;
  }

  closeEditor(): void {
    this.editorOpen = false;
    this.editingLog = null;
    this.errorMessage = '';
  }

  saveLog(): void {
    if (this.logForm.invalid) {
      this.logForm.markAllAsTouched();
      return;
    }
    const value = this.logForm.getRawValue();
    if (!value.summary.trim() && !value.activities.trim()) {
      this.errorMessage = 'Daily log requires summary or activities.';
      return;
    }
    const request: DailyLogRequest = {
      logDate: value.logDate,
      weather: value.weather,
      summary: value.summary || null,
      workerCount: Number(value.workerCount),
      activities: value.activities || null,
      issues: value.issues || null,
      materialsUsed: value.materialsUsed || null,
      observations: value.observations || null
    };
    const wasEditing = Boolean(this.editingLog);
    const call = this.editingLog
      ? this.dailyLogService.update(this.editingLog.id, request)
      : this.dailyLogService.create(value.projectId, request);
    this.saving = true;
    call.pipe(finalize(() => (this.saving = false))).subscribe({
      next: () => {
        this.toastService.success(wasEditing ? 'Daily log updated' : 'Daily log created', `Daily log for ${request.logDate}.`);
        this.closeEditor();
        this.loadLogs();
      },
      error: (error) => (this.errorMessage = this.apiErrorService.message(error))
    });
  }

  async deleteLog(log: DailyLog): Promise<void> {
    const confirmed = await this.confirmDialog.confirm({
      title: 'Delete daily log',
      message: `Daily log for ${log.logDate} will be permanently removed.`,
      confirmText: 'Delete log',
      tone: 'danger'
    });
    if (!confirmed) {
      return;
    }
    this.dailyLogService.delete(log.id).subscribe({
      next: () => {
        this.toastService.success('Daily log deleted', log.logDate);
        this.loadLogs();
      },
      error: (error) => (this.errorMessage = this.apiErrorService.message(error))
    });
  }

  private hasAnyRole(roles: RoleName[]): boolean {
    return this.authService.hasAnyRole(roles);
  }
}
