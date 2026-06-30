import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { finalize, forkJoin, of } from 'rxjs';
import { User, RoleName } from '../../../core/auth/models/auth.models';
import { AuthService } from '../../../core/auth/services/auth.service';
import { UserService } from '../../../core/auth/services/user.service';
import { ApiErrorService } from '../../../core/error/api-error.service';
import { LanguageService } from '../../../core/i18n/language.service';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { LoadingStateComponent } from '../../../shared/components/loading-state/loading-state.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { ConfirmDialogService } from '../../../shared/services/confirm-dialog.service';
import { ToastService } from '../../../shared/services/toast.service';
import { Project } from '../../projects/models/project.models';
import { ProjectService } from '../../projects/services/project.service';
import { TaskPriorityBadgeComponent } from '../components/task-priority-badge.component';
import { TaskStatusBadgeComponent } from '../components/task-status-badge.component';
import { Task, TaskPriority, TaskRequest, TaskStatus } from '../models/task.models';
import { TaskService } from '../services/task.service';

@Component({
  selector: 'app-tasks-page',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    PageHeaderComponent,
    LoadingStateComponent,
    EmptyStateComponent,
    TaskStatusBadgeComponent,
    TaskPriorityBadgeComponent
  ],
  template: `
    <section class="page-content">
      <app-page-header [title]="project ? 'Project tasks' : 'Tasks'" eyebrow="Operations" [description]="project ? project.name : 'Tasks by project, priority and due date.'">
        <a class="btn btn-secondary" *ngIf="project" [routerLink]="['/projects', project.id]"><i class="pi pi-arrow-left"></i>Back</a>
        <button class="btn btn-primary" type="button" *ngIf="canManage" (click)="startCreate()"><i class="pi pi-plus"></i>New task</button>
      </app-page-header>

      <section class="summary-grid" *ngIf="tasks.length > 0">
        <article class="panel metric"><span>Pending</span><strong>{{ countStatus('TODO') }}</strong></article>
        <article class="panel metric"><span>In progress</span><strong>{{ countStatus('IN_PROGRESS') }}</strong></article>
        <article class="panel metric"><span>Blocked</span><strong>{{ countStatus('BLOCKED') }}</strong></article>
        <article class="panel metric"><span>Overdue</span><strong>{{ countOverdue() }}</strong></article>
        <article class="panel metric"><span>Critical</span><strong>{{ countCritical() }}</strong></article>
      </section>

      <form class="filters panel" [formGroup]="filtersForm" (ngSubmit)="loadTasks()">
        <div class="form-field">
          <label>Search</label>
          <input formControlName="search" placeholder="Title, description or project">
        </div>
        <div class="form-field" *ngIf="!projectId">
          <label>Project</label>
          <select formControlName="projectId">
            <option value="">All</option>
            <option *ngFor="let item of projects" [value]="item.id">{{ item.code }}</option>
          </select>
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
          <label>Responsible</label>
          <select formControlName="assignedToUserId">
            <option value="">All</option>
            <option *ngFor="let user of users" [value]="user.id">{{ user.fullName }}</option>
          </select>
        </div>
        <div class="form-field">
          <label>Critical</label>
          <select formControlName="isCritical">
            <option value="">All</option>
            <option [ngValue]="true">Critical</option>
            <option [ngValue]="false">Not critical</option>
          </select>
        </div>
        <div class="form-field">
          <label>Overdue</label>
          <select formControlName="overdue">
            <option value="">All</option>
            <option [ngValue]="true">Overdue</option>
            <option [ngValue]="false">Not overdue</option>
          </select>
        </div>
        <button class="btn btn-secondary" type="submit"><i class="pi pi-filter"></i>Apply</button>
      </form>

      <form class="panel editor" *ngIf="canManage && editorOpen" [formGroup]="taskForm" (ngSubmit)="saveTask()">
        <div class="editor-head">
          <h2>{{ editingTask ? 'Edit task' : 'Create task' }}</h2>
          <button class="btn btn-secondary" type="button" (click)="closeEditor()">Cancel</button>
        </div>
        <div class="form-grid">
          <div class="form-field" *ngIf="!projectId">
            <label>Project</label>
            <select formControlName="projectId">
              <option value="">Select project</option>
              <option *ngFor="let item of projects" [value]="item.id">{{ item.code }} · {{ item.name }}</option>
            </select>
            <span class="field-error" *ngIf="taskForm.controls.projectId.touched && taskForm.controls.projectId.invalid">Project is required.</span>
          </div>
          <div class="form-field">
            <label>Title</label>
            <input formControlName="title">
            <span class="field-error" *ngIf="taskForm.controls.title.touched && taskForm.controls.title.invalid">Title is required.</span>
          </div>
          <div class="form-field">
            <label>Responsible</label>
            <select formControlName="assignedToUserId">
              <option value="">Unassigned</option>
              <option *ngFor="let user of users" [value]="user.id">{{ user.fullName }}</option>
            </select>
          </div>
          <div class="form-field">
            <label>Priority</label>
            <select formControlName="priority">
              <option *ngFor="let priority of priorities" [value]="priority">{{ language.priority(priority) }}</option>
            </select>
          </div>
          <div class="form-field">
            <label>Status</label>
            <select formControlName="status">
              <option *ngFor="let status of statuses" [value]="status">{{ language.status(status) }}</option>
            </select>
          </div>
          <div class="form-field">
            <label>Due date</label>
            <input type="date" formControlName="dueDate">
          </div>
          <label class="check-field">
            <input type="checkbox" formControlName="isCritical">
            <span>Critical task</span>
          </label>
          <div class="form-field wide">
            <label>Description</label>
            <textarea rows="3" formControlName="description"></textarea>
          </div>
        </div>
        <p class="field-error" *ngIf="errorMessage">{{ errorMessage }}</p>
        <button class="btn btn-primary" type="submit" [disabled]="saving"><i class="pi" [ngClass]="saving ? 'pi-spin pi-spinner' : 'pi-save'"></i>Save task</button>
      </form>

      <div class="panel table-panel">
        <app-loading-state *ngIf="loading" label="Loading tasks" />
        <app-empty-state *ngIf="!loading && tasks.length === 0" title="No tasks found" message="Create or adjust filters to see project tasks." />
        <div class="table-scroll" *ngIf="!loading && tasks.length > 0">
          <table class="data-table">
            <thead>
              <tr>
                <th>Task</th>
                <th>Project</th>
                <th>Responsible</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Due date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let task of tasks" [class.overdue]="task.isOverdue">
                <td><strong>{{ task.title }}</strong><br><small *ngIf="task.description">{{ task.description }}</small></td>
                <td><a [routerLink]="['/projects', task.project.id]">{{ task.project.code }}</a></td>
                <td>{{ task.assignedToUser?.fullName || 'Unassigned' }}</td>
                <td><app-task-priority-badge [value]="task.priority" /></td>
                <td>
                  <app-task-status-badge [value]="task.status" />
                  <select class="status-select" *ngIf="canManage" [value]="task.status" (change)="onStatusChange(task, $event)">
                    <option *ngFor="let status of statuses" [value]="status" [selected]="status === task.status">{{ language.status(status) }}</option>
                  </select>
                </td>
                <td>
                  {{ task.dueDate || 'No due date' }}
                  <span class="overdue-label" *ngIf="task.isOverdue">Overdue</span>
                </td>
                <td class="actions">
                  <button class="btn btn-secondary" type="button" *ngIf="canManage" (click)="startEdit(task)"><i class="pi pi-pencil"></i></button>
                  <button class="btn btn-danger" type="button" *ngIf="canDelete" (click)="deleteTask(task)"><i class="pi pi-trash"></i></button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>
  `,
  styles: `
    .summary-grid {
      display: grid;
      grid-template-columns: repeat(5, minmax(0, 1fr));
      gap: 12px;
    }

    .metric {
      display: grid;
      gap: 6px;
      padding: 16px;
    }

    .metric span,
    small {
      color: var(--color-text-muted);
      font-weight: 800;
    }

    .metric strong {
      font-size: 1.6rem;
    }

    .filters {
      display: grid;
      grid-template-columns: minmax(210px, 1fr) repeat(6, minmax(135px, 160px)) auto;
      align-items: end;
      gap: 12px;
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

    .check-field {
      display: flex;
      align-items: center;
      gap: 10px;
      min-height: 44px;
      font-weight: 800;
    }

    .table-panel {
      padding: 6px;
      overflow: hidden;
    }

    .table-scroll {
      overflow-x: auto;
    }

    .status-select {
      width: 150px;
      min-height: 34px;
      margin-top: 8px;
      padding: 0 8px;
    }

    .overdue {
      background: #fef2f2;
    }

    .overdue-label {
      display: inline-flex;
      margin-top: 6px;
      color: var(--color-error);
      font-weight: 900;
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

    @media (max-width: 1280px) {
      .filters,
      .form-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }

      .wide {
        grid-column: span 2;
      }
    }

    @media (max-width: 720px) {
      .summary-grid,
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
export class TasksPageComponent implements OnInit {
  private readonly fb = inject(FormBuilder);

  readonly statuses: TaskStatus[] = ['TODO', 'IN_PROGRESS', 'BLOCKED', 'DONE', 'CANCELLED'];
  readonly priorities: TaskPriority[] = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];

  projectId = '';
  project: Project | null = null;
  projects: Project[] = [];
  users: User[] = [];
  tasks: Task[] = [];
  loading = true;
  saving = false;
  editorOpen = false;
  editingTask: Task | null = null;
  errorMessage = '';

  readonly filtersForm = this.fb.nonNullable.group({
    search: [''],
    projectId: [''],
    status: ['' as TaskStatus | ''],
    priority: ['' as TaskPriority | ''],
    assignedToUserId: [''],
    isCritical: ['' as boolean | ''],
    overdue: ['' as boolean | '']
  });

  readonly taskForm = this.fb.nonNullable.group({
    projectId: ['', Validators.required],
    title: ['', Validators.required],
    description: [''],
    assignedToUserId: [''],
    priority: ['MEDIUM' as TaskPriority, Validators.required],
    status: ['TODO' as TaskStatus, Validators.required],
    dueDate: [''],
    isCritical: [false]
  });

  constructor(
    private readonly route: ActivatedRoute,
    private readonly taskService: TaskService,
    private readonly projectService: ProjectService,
    private readonly userService: UserService,
    private readonly authService: AuthService,
    private readonly apiErrorService: ApiErrorService,
    readonly language: LanguageService,
    private readonly confirmDialog: ConfirmDialogService,
    private readonly toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.projectId = this.route.snapshot.paramMap.get('id') ?? '';
    this.loadLookups();
    this.loadTasks();
  }

  get canManage(): boolean {
    return this.hasAnyRole(['ADMIN', 'MANAGER', 'SUPERVISOR']);
  }

  get canDelete(): boolean {
    return this.hasAnyRole(['ADMIN', 'MANAGER']);
  }

  loadLookups(): void {
    forkJoin({
      projects: this.projectId ? of(null) : this.projectService.findAll({ size: 100, sort: 'name,asc' }),
      project: this.projectId ? this.projectService.findById(this.projectId) : of(null),
      users: this.userService.findAll(0, 100)
    }).subscribe({
      next: ({ projects, project, users }) => {
        this.projects = projects?.data.content ?? [];
        this.project = project?.data ?? null;
        this.users = users.data.content;
      },
      error: (error) => (this.errorMessage = this.apiErrorService.message(error))
    });
  }

  loadTasks(): void {
    this.loading = true;
    const filters = this.filtersForm.getRawValue();
    const call = this.projectId
      ? this.taskService.byProject(this.projectId, filters)
      : this.taskService.findAll(filters);
    call.subscribe({
      next: (response) => {
        this.tasks = response.data.content;
        this.loading = false;
      },
      error: (error) => {
        this.errorMessage = this.apiErrorService.message(error);
        this.loading = false;
      }
    });
  }

  startCreate(): void {
    this.editingTask = null;
    this.taskForm.reset({
      projectId: this.projectId,
      title: '',
      description: '',
      assignedToUserId: '',
      priority: 'MEDIUM',
      status: 'TODO',
      dueDate: '',
      isCritical: false
    });
    this.errorMessage = '';
    this.editorOpen = true;
  }

  startEdit(task: Task): void {
    this.editingTask = task;
    this.taskForm.reset({
      projectId: task.project.id,
      title: task.title,
      description: task.description ?? '',
      assignedToUserId: task.assignedToUser?.id ?? '',
      priority: task.priority,
      status: task.status,
      dueDate: task.dueDate ?? '',
      isCritical: task.isCritical
    });
    this.errorMessage = '';
    this.editorOpen = true;
  }

  closeEditor(): void {
    this.editorOpen = false;
    this.editingTask = null;
    this.errorMessage = '';
  }

  saveTask(): void {
    if (this.taskForm.invalid) {
      this.taskForm.markAllAsTouched();
      return;
    }
    const value = this.taskForm.getRawValue();
    const request: TaskRequest = {
      title: value.title,
      description: value.description || null,
      assignedToUserId: value.assignedToUserId || null,
      priority: value.priority,
      status: value.status,
      dueDate: value.dueDate || null,
      isCritical: Boolean(value.isCritical)
    };
    const call = this.editingTask
      ? this.taskService.update(this.editingTask.id, request)
      : this.taskService.create(value.projectId, request);
    this.saving = true;
    call.pipe(finalize(() => (this.saving = false))).subscribe({
      next: () => {
        const wasEditing = Boolean(this.editingTask);
        this.closeEditor();
        this.toastService.success(wasEditing ? 'Task updated' : 'Task created');
        this.loadTasks();
      },
      error: (error) => (this.errorMessage = this.apiErrorService.message(error))
    });
  }

  onStatusChange(task: Task, event: Event): void {
    const status = (event.target as HTMLSelectElement).value as TaskStatus;
    if (status !== task.status) {
      this.taskService.updateStatus(task.id, status).subscribe({
        next: () => {
          this.toastService.success('Task status updated', task.title);
          this.loadTasks();
        },
        error: (error) => (this.errorMessage = this.apiErrorService.message(error))
      });
    }
  }

  async deleteTask(task: Task): Promise<void> {
    const confirmed = await this.confirmDialog.confirm({
      title: 'Delete task',
      message: `Task "${task.title}" will be permanently removed.`,
      confirmText: 'Delete task',
      tone: 'danger'
    });
    if (!confirmed) {
      return;
    }
    this.taskService.delete(task.id).subscribe({
      next: () => {
        this.toastService.success('Task deleted', task.title);
        this.loadTasks();
      },
      error: (error) => (this.errorMessage = this.apiErrorService.message(error))
    });
  }

  countStatus(status: TaskStatus): number {
    return this.tasks.filter((task) => task.status === status).length;
  }

  countOverdue(): number {
    return this.tasks.filter((task) => task.isOverdue).length;
  }

  countCritical(): number {
    return this.tasks.filter((task) => task.isCritical && task.status !== 'DONE' && task.status !== 'CANCELLED').length;
  }

  private hasAnyRole(roles: RoleName[]): boolean {
    return this.authService.hasAnyRole(roles);
  }
}
