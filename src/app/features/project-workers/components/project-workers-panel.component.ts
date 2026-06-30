import { CommonModule } from '@angular/common';
import { Component, Input, OnChanges, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { AuthService } from '../../../core/auth/services/auth.service';
import { ApiErrorService } from '../../../core/error/api-error.service';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { LoadingStateComponent } from '../../../shared/components/loading-state/loading-state.component';
import { MoneyCellComponent } from '../../../shared/components/money-cell/money-cell.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { ConfirmDialogService } from '../../../shared/services/confirm-dialog.service';
import { ToastService } from '../../../shared/services/toast.service';
import { WorkerAvailability } from '../../workers/models/worker.models';
import { WorkerService } from '../../workers/services/worker.service';
import { ProjectWorker } from '../models/project-worker.models';
import { ProjectWorkerService } from '../services/project-worker.service';

@Component({
  selector: 'app-project-workers-panel',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, StatusBadgeComponent, LoadingStateComponent, EmptyStateComponent, MoneyCellComponent],
  template: `
    <section class="panel assignment-panel">
      <div class="panel-head">
        <div>
          <h2>Assigned workers</h2>
          <p>Current team, agreed rates and assignment history.</p>
        </div>
        <button class="btn btn-primary" type="button" *ngIf="canManage" (click)="toggleForm()">
          <i class="pi pi-user-plus"></i>
          Assign
        </button>
      </div>

      <form class="assignment-form" *ngIf="canManage && formOpen" [formGroup]="assignmentForm" (ngSubmit)="assignWorker()">
        <div class="form-field">
          <label>Worker</label>
          <select formControlName="workerId">
            <option value="">Select worker</option>
            <option *ngFor="let worker of availableWorkers" [value]="worker.id">{{ worker.fullName }} - {{ worker.trade }}</option>
          </select>
        </div>
        <div class="form-field">
          <label>Role</label>
          <input formControlName="roleOnProject">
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
          <label>Agreed daily rate</label>
          <input type="number" min="0" formControlName="agreedDailyRate">
        </div>
        <button class="btn btn-primary" type="submit" [disabled]="saving">
          <i class="pi" [ngClass]="saving ? 'pi-spin pi-spinner' : 'pi-check'"></i>
          Save
        </button>
      </form>

      <p class="field-error" *ngIf="errorMessage">{{ errorMessage }}</p>
      <app-loading-state *ngIf="loading" label="Loading assignments" />
      <app-empty-state *ngIf="!loading && assignments.length === 0" title="No assigned workers" message="Assign workers to build the project team." />

      <div class="table-scroll" *ngIf="!loading && assignments.length > 0">
        <table class="data-table">
          <thead>
            <tr>
              <th>Worker</th>
              <th>Role</th>
              <th>Dates</th>
              <th>Rate</th>
              <th>Status</th>
              <th *ngIf="canManage">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let assignment of assignments">
              <td>{{ assignment.worker.fullName }}</td>
              <td>{{ assignment.roleOnProject }}</td>
              <td>{{ assignment.startDate }} - {{ assignment.endDate || 'Active' }}</td>
              <td><app-money-cell [value]="assignment.agreedDailyRate" /></td>
              <td><app-status-badge [value]="assignment.status" /></td>
              <td class="actions" *ngIf="canManage">
                <button class="btn btn-secondary" type="button" *ngIf="assignment.status === 'ACTIVE'" (click)="finishAssignment(assignment)">
                  <i class="pi pi-check"></i>
                </button>
                <button class="btn btn-secondary" type="button" *ngIf="assignment.status === 'ACTIVE'" (click)="cancelAssignment(assignment)">
                  <i class="pi pi-times"></i>
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  `,
  styles: `
    .assignment-panel {
      display: grid;
      gap: 16px;
      padding: 18px;
    }

    .panel-head {
      display: flex;
      justify-content: space-between;
      gap: 14px;
    }

    h2,
    p {
      margin: 0;
    }

    p {
      color: var(--color-text-muted);
      font-weight: 600;
    }

    .assignment-form {
      display: grid;
      grid-template-columns: 1.2fr 1fr repeat(3, minmax(130px, 0.6fr)) auto;
      gap: 12px;
      align-items: end;
      border-top: 1px solid var(--color-border);
      padding-top: 16px;
    }

    select {
      min-height: 44px;
      border: 1px solid var(--color-border);
      border-radius: 8px;
      padding: 0 12px;
      background: #ffffff;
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

    @media (max-width: 1100px) {
      .assignment-form {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }

    @media (max-width: 640px) {
      .panel-head,
      .assignment-form {
        grid-template-columns: 1fr;
      }

      .panel-head {
        display: grid;
      }
    }
  `
})
export class ProjectWorkersPanelComponent implements OnChanges {
  private readonly fb = inject(FormBuilder);

  @Input({ required: true }) projectId = '';

  assignments: ProjectWorker[] = [];
  workers: WorkerAvailability[] = [];
  loading = false;
  saving = false;
  formOpen = false;
  errorMessage = '';

  readonly assignmentForm = this.fb.nonNullable.group({
    workerId: ['', Validators.required],
    roleOnProject: ['', Validators.required],
    startDate: [new Date().toISOString().slice(0, 10), Validators.required],
    endDate: [''],
    agreedDailyRate: [0, [Validators.required, Validators.min(0)]]
  });

  constructor(
    private readonly projectWorkerService: ProjectWorkerService,
    private readonly workerService: WorkerService,
    private readonly authService: AuthService,
    private readonly apiErrorService: ApiErrorService,
    private readonly confirmDialog: ConfirmDialogService,
    private readonly toastService: ToastService
  ) {}

  ngOnChanges(): void {
    if (this.projectId) {
      this.loadAssignments();
      this.loadWorkers();
    }
  }

  get canManage(): boolean {
    return this.authService.hasAnyRole(['ADMIN', 'MANAGER']);
  }

  get availableWorkers(): WorkerAvailability[] {
    const activeIds = new Set(this.assignments.filter((item) => item.status === 'ACTIVE').map((item) => item.worker.id));
    return this.workers.filter((worker) => !activeIds.has(worker.id));
  }

  toggleForm(): void {
    this.formOpen = !this.formOpen;
  }

  loadAssignments(): void {
    this.loading = true;
    this.projectWorkerService.findByProject(this.projectId).subscribe({
      next: (response) => {
        this.assignments = response.data.content;
        this.loading = false;
      },
      error: (error) => {
        this.errorMessage = this.apiErrorService.message(error);
        this.loading = false;
      }
    });
  }

  loadWorkers(): void {
    this.workerService.availability().subscribe({
      next: (response) => (this.workers = response.data.content),
      error: (error) => (this.errorMessage = this.apiErrorService.message(error))
    });
  }

  assignWorker(): void {
    if (this.assignmentForm.invalid) {
      this.assignmentForm.markAllAsTouched();
      return;
    }
    const value = this.assignmentForm.getRawValue();
    this.saving = true;
    this.projectWorkerService
      .assign(this.projectId, {
        workerId: value.workerId,
        roleOnProject: value.roleOnProject,
        startDate: value.startDate,
        endDate: value.endDate || null,
        agreedDailyRate: Number(value.agreedDailyRate)
      })
      .pipe(finalize(() => (this.saving = false)))
      .subscribe({
        next: () => {
          const assignedWorker = this.workers.find((worker) => worker.id === value.workerId);
          this.toastService.success('Worker assigned', assignedWorker?.fullName ?? value.roleOnProject);
          this.assignmentForm.reset({
            workerId: '',
            roleOnProject: '',
            startDate: new Date().toISOString().slice(0, 10),
            endDate: '',
            agreedDailyRate: 0
          });
          this.formOpen = false;
          this.loadAssignments();
          this.loadWorkers();
        },
        error: (error) => (this.errorMessage = this.apiErrorService.message(error))
      });
  }

  finishAssignment(assignment: ProjectWorker): void {
    const today = new Date().toISOString().slice(0, 10);
    this.projectWorkerService.finish(this.projectId, assignment.id, { endDate: today }).subscribe({
      next: () => {
        this.toastService.success('Assignment finished', assignment.worker.fullName);
        this.loadAssignments();
        this.loadWorkers();
      },
      error: (error) => (this.errorMessage = this.apiErrorService.message(error))
    });
  }

  async cancelAssignment(assignment: ProjectWorker): Promise<void> {
    const confirmed = await this.confirmDialog.confirm({
      title: 'Cancel assignment',
      message: `${assignment.worker.fullName} will be removed from this project assignment.`,
      confirmText: 'Cancel assignment',
      tone: 'danger'
    });
    if (!confirmed) {
      return;
    }
    this.projectWorkerService.cancel(this.projectId, assignment.id).subscribe({
      next: () => {
        this.toastService.success('Assignment cancelled', assignment.worker.fullName);
        this.loadAssignments();
        this.loadWorkers();
      },
      error: (error) => (this.errorMessage = this.apiErrorService.message(error))
    });
  }
}
