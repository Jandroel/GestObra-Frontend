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
import { Worker, WorkerRequest, WorkerStatus, WorkerTrade } from '../models/worker.models';
import { WorkerService } from '../services/worker.service';

@Component({
  selector: 'app-workers-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, PageHeaderComponent, StatusBadgeComponent, LoadingStateComponent, EmptyStateComponent, MoneyCellComponent],
  template: `
    <section class="page-content">
      <app-page-header title="Workers" eyebrow="Field team" description="Trades, availability and assignment history.">
        <button class="btn btn-primary" type="button" *ngIf="canManage" (click)="startCreate()"><i class="pi pi-plus"></i>New worker</button>
      </app-page-header>

      <form class="filters panel" [formGroup]="filtersForm" (ngSubmit)="loadWorkers()">
        <div class="form-field">
          <label>Search</label>
          <input formControlName="search" placeholder="Name or document">
        </div>
        <div class="form-field">
          <label>Status</label>
          <select formControlName="status">
            <option value="">All</option>
            <option *ngFor="let status of statuses" [value]="status">{{ language.status(status) }}</option>
          </select>
        </div>
        <div class="form-field">
          <label>Trade</label>
          <select formControlName="trade">
            <option value="">All</option>
            <option *ngFor="let trade of trades" [value]="trade">{{ language.trade(trade) }}</option>
          </select>
        </div>
        <button class="btn btn-secondary" type="submit"><i class="pi pi-filter"></i>Apply</button>
      </form>

      <form class="panel editor" *ngIf="canManage && editorOpen" [formGroup]="workerForm" (ngSubmit)="saveWorker()">
        <div class="editor-head">
          <h2>{{ editingWorker ? 'Edit worker' : 'Create worker' }}</h2>
          <button class="btn btn-secondary" type="button" (click)="closeEditor()">Cancel</button>
        </div>
        <div class="form-grid">
          <div class="form-field">
            <label>First name</label>
            <input formControlName="firstName">
          </div>
          <div class="form-field">
            <label>Last name</label>
            <input formControlName="lastName">
          </div>
          <div class="form-field">
            <label>Document</label>
            <input formControlName="documentNumber">
          </div>
          <div class="form-field">
            <label>Trade</label>
            <select formControlName="trade">
              <option *ngFor="let trade of trades" [value]="trade">{{ language.trade(trade) }}</option>
            </select>
          </div>
          <div class="form-field">
            <label>Daily rate</label>
            <input type="number" min="0" formControlName="dailyRate">
          </div>
          <div class="form-field">
            <label>Status</label>
            <select formControlName="status">
              <option *ngFor="let status of statuses" [value]="status">{{ language.status(status) }}</option>
            </select>
          </div>
          <div class="form-field">
            <label>Email</label>
            <input formControlName="email">
          </div>
          <div class="form-field">
            <label>Phone</label>
            <input formControlName="phone">
          </div>
        </div>
        <p class="field-error" *ngIf="errorMessage">{{ errorMessage }}</p>
        <button class="btn btn-primary" type="submit" [disabled]="saving"><i class="pi pi-save"></i>Save worker</button>
      </form>

      <div class="panel table-panel">
        <app-loading-state *ngIf="loading" label="Loading workers" />
        <app-empty-state *ngIf="!loading && workers.length === 0" title="No workers found" message="Create or adjust filters to see worker records." />
        <div class="table-scroll" *ngIf="!loading && workers.length > 0">
          <table class="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Document</th>
                <th>Trade</th>
                <th>Rate</th>
                <th>Projects</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let worker of workers">
                <td><a [routerLink]="['/workers', worker.id]">{{ worker.fullName }}</a></td>
                <td>{{ worker.documentNumber }}</td>
                <td>{{ language.trade(worker.trade) }}</td>
                <td><app-money-cell [value]="worker.dailyRate" /></td>
                <td>{{ worker.currentProjectCount }}</td>
                <td><app-status-badge [value]="worker.status" /></td>
                <td class="actions">
                  <a class="btn btn-secondary" [routerLink]="['/workers', worker.id]"><i class="pi pi-eye"></i></a>
                  <button class="btn btn-secondary" type="button" *ngIf="canManage" (click)="startEdit(worker)"><i class="pi pi-pencil"></i></button>
                  <button class="btn btn-secondary" type="button" *ngIf="canManage" (click)="toggleStatus(worker)">
                    <i class="pi" [ngClass]="worker.status === 'INACTIVE' ? 'pi-check' : 'pi-ban'"></i>
                  </button>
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
      grid-template-columns: minmax(220px, 1fr) 180px 220px auto;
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

    .actions {
      display: flex;
      gap: 8px;
    }

    .actions .btn {
      width: 38px;
      min-height: 38px;
      padding: 0;
    }

    @media (max-width: 980px) {
      .filters,
      .form-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }

    @media (max-width: 640px) {
      .filters,
      .form-grid {
        grid-template-columns: 1fr;
      }
    }
  `
})
export class WorkersPageComponent implements OnInit {
  private readonly fb = inject(FormBuilder);

  readonly statuses: WorkerStatus[] = ['AVAILABLE', 'ASSIGNED', 'INACTIVE'];
  readonly trades: WorkerTrade[] = ['MASTER_BUILDER', 'MASON', 'ELECTRICIAN', 'PLUMBER', 'PAINTER', 'CARPENTER', 'WELDER', 'HELPER', 'SUPERVISOR', 'OTHER'];

  workers: Worker[] = [];
  loading = true;
  saving = false;
  editorOpen = false;
  editingWorker: Worker | null = null;
  errorMessage = '';

  readonly filtersForm = this.fb.nonNullable.group({
    search: [''],
    status: ['' as WorkerStatus | ''],
    trade: ['' as WorkerTrade | '']
  });

  readonly workerForm = this.fb.nonNullable.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    documentNumber: ['', Validators.required],
    phone: [''],
    email: ['', Validators.email],
    trade: ['MASTER_BUILDER' as WorkerTrade, Validators.required],
    dailyRate: [0, [Validators.required, Validators.min(0)]],
    status: ['AVAILABLE' as WorkerStatus]
  });

  constructor(
    private readonly workerService: WorkerService,
    private readonly authService: AuthService,
    private readonly apiErrorService: ApiErrorService,
    private readonly confirmDialog: ConfirmDialogService,
    private readonly toastService: ToastService,
    readonly language: LanguageService
  ) {}

  ngOnInit(): void {
    this.loadWorkers();
  }

  get canManage(): boolean {
    return this.authService.hasAnyRole(['ADMIN', 'MANAGER']);
  }

  loadWorkers(): void {
    this.loading = true;
    this.workerService.findAll(this.filtersForm.getRawValue()).subscribe({
      next: (response) => {
        this.workers = response.data.content;
        this.loading = false;
      },
      error: (error) => {
        this.errorMessage = this.apiErrorService.message(error);
        this.loading = false;
      }
    });
  }

  startCreate(): void {
    this.editingWorker = null;
    this.workerForm.reset({
      firstName: '',
      lastName: '',
      documentNumber: '',
      phone: '',
      email: '',
      trade: 'MASTER_BUILDER',
      dailyRate: 0,
      status: 'AVAILABLE'
    });
    this.editorOpen = true;
  }

  startEdit(worker: Worker): void {
    this.editingWorker = worker;
    this.workerForm.reset({
      firstName: worker.firstName,
      lastName: worker.lastName,
      documentNumber: worker.documentNumber,
      phone: worker.phone ?? '',
      email: worker.email ?? '',
      trade: worker.trade,
      dailyRate: worker.dailyRate,
      status: worker.status
    });
    this.editorOpen = true;
  }

  closeEditor(): void {
    this.editorOpen = false;
    this.editingWorker = null;
    this.errorMessage = '';
  }

  saveWorker(): void {
    if (this.workerForm.invalid) {
      this.workerForm.markAllAsTouched();
      return;
    }
    const value = this.workerForm.getRawValue();
    const request: WorkerRequest = { ...value, dailyRate: Number(value.dailyRate) };
    const wasEditing = Boolean(this.editingWorker);
    const call = this.editingWorker ? this.workerService.update(this.editingWorker.id, request) : this.workerService.create(request);
    this.saving = true;
    call.pipe(finalize(() => (this.saving = false))).subscribe({
      next: () => {
        this.toastService.success(wasEditing ? 'Worker updated' : 'Worker created', `${request.firstName} ${request.lastName}`);
        this.closeEditor();
        this.loadWorkers();
      },
      error: (error) => (this.errorMessage = this.apiErrorService.message(error))
    });
  }

  async toggleStatus(worker: Worker): Promise<void> {
    const status: WorkerStatus = worker.status === 'INACTIVE' ? 'AVAILABLE' : 'INACTIVE';
    if (status === 'INACTIVE') {
      const confirmed = await this.confirmDialog.confirm({
        title: 'Deactivate worker',
        message: `${worker.fullName} will no longer be available for new project assignments.`,
        confirmText: 'Deactivate',
        tone: 'warning'
      });
      if (!confirmed) {
        return;
      }
    }
    this.workerService.updateStatus(worker.id, status).subscribe({
      next: () => {
        this.toastService.success(status === 'INACTIVE' ? 'Worker deactivated' : 'Worker activated', worker.fullName);
        this.loadWorkers();
      },
      error: (error) => (this.errorMessage = this.apiErrorService.message(error))
    });
  }
}
