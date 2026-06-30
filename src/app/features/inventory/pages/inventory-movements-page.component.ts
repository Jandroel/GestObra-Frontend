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
import { Material } from '../../materials/models/material.models';
import { MaterialService } from '../../materials/services/material.service';
import { Project } from '../../projects/models/project.models';
import { ProjectService } from '../../projects/services/project.service';
import { InventoryMovement, InventoryMovementRequest, InventoryMovementType } from '../models/inventory.models';
import { InventoryService } from '../services/inventory.service';

@Component({
  selector: 'app-inventory-movements-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, PageHeaderComponent, LoadingStateComponent, EmptyStateComponent, MoneyCellComponent, StatusBadgeComponent],
  template: `
    <section class="page-content">
      <app-page-header title="Inventory Movements" eyebrow="Warehouse" description="Material inputs, outputs, returns, losses and adjustments.">
        <a class="btn btn-secondary" routerLink="/inventory/summary"><i class="pi pi-chart-bar"></i>Summary</a>
        <button class="btn btn-primary" type="button" *ngIf="canCreate" (click)="startCreate()"><i class="pi pi-plus"></i>New movement</button>
      </app-page-header>

      <form class="filters panel" [formGroup]="filtersForm" (ngSubmit)="loadMovements()">
        <div class="form-field">
          <label>Search</label>
          <input formControlName="search" placeholder="Material, reason or reference">
        </div>
        <div class="form-field">
          <label>Material</label>
          <select formControlName="materialId">
            <option value="">All</option>
            <option *ngFor="let material of materials" [value]="material.id">{{ material.sku }} - {{ material.name }}</option>
          </select>
        </div>
        <div class="form-field">
          <label>Type</label>
          <select formControlName="type">
            <option value="">All</option>
            <option *ngFor="let type of movementTypes" [value]="type">{{ language.movement(type) }}</option>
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

      <form class="panel editor" *ngIf="canCreate && editorOpen" [formGroup]="movementForm" (ngSubmit)="saveMovement()">
        <div class="editor-head">
          <h2>Register movement</h2>
          <button class="btn btn-secondary" type="button" (click)="closeEditor()">Cancel</button>
        </div>
        <div class="form-grid">
          <div class="form-field">
            <label>Type</label>
            <select formControlName="type">
              <option *ngFor="let type of availableTypes" [value]="type">{{ language.movement(type) }}</option>
            </select>
          </div>
          <div class="form-field">
            <label>Material</label>
            <select formControlName="materialId" (change)="applySelectedMaterialCost()">
              <option value="">Select material</option>
              <option *ngFor="let material of materials" [value]="material.id">{{ material.sku }} - {{ material.name }}</option>
            </select>
          </div>
          <div class="form-field" *ngIf="requiresProject">
            <label>Project</label>
            <select formControlName="projectId">
              <option value="">Select project</option>
              <option *ngFor="let project of projects" [value]="project.id">{{ project.code }} - {{ project.name }}</option>
            </select>
          </div>
          <div class="form-field">
            <label>Quantity</label>
            <input type="number" min="0.001" step="0.001" formControlName="quantity">
          </div>
          <div class="form-field">
            <label>Unit cost</label>
            <input type="number" min="0" step="0.01" formControlName="unitCost">
          </div>
          <div class="form-field">
            <label>Date</label>
            <input type="date" formControlName="movementDate">
          </div>
          <div class="form-field wide">
            <label>Reason</label>
            <input formControlName="reason">
          </div>
        </div>
        <p class="field-error" *ngIf="errorMessage">{{ errorMessage }}</p>
        <button class="btn btn-primary" type="submit" [disabled]="saving"><i class="pi" [ngClass]="saving ? 'pi-spin pi-spinner' : 'pi-save'"></i>Save movement</button>
      </form>

      <div class="panel table-panel">
        <app-loading-state *ngIf="loading" label="Loading movements" />
        <app-empty-state *ngIf="!loading && movements.length === 0" title="No movements found" message="Register or adjust filters to see inventory movement." />
        <div class="table-scroll" *ngIf="!loading && movements.length > 0">
          <table class="data-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Material</th>
                <th>Type</th>
                <th>Quantity</th>
                <th>Cost</th>
                <th>Before</th>
                <th>After</th>
                <th>Reference</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let movement of movements">
                <td>{{ movement.movementDate }}</td>
                <td><a [routerLink]="['/materials', movement.material.id]">{{ movement.material.sku }}<br><strong>{{ movement.material.name }}</strong></a></td>
                <td><span class="status-badge" [ngClass]="'status-' + movement.type.toLowerCase()">{{ language.movement(movement.type) }}</span></td>
                <td>{{ movement.quantity }} {{ language.unit(movement.material.unit) }}</td>
                <td><app-money-cell [value]="movement.totalCost" /></td>
                <td>{{ movement.stockBefore }}</td>
                <td>{{ movement.stockAfter }}</td>
                <td>{{ movement.project?.code || movement.purchase?.purchaseNumber || movement.reason || 'Warehouse' }}</td>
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
      grid-template-columns: minmax(200px, 1fr) minmax(220px, 1fr) 150px 150px 150px auto;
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

    @media (max-width: 1180px) {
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
      .form-grid {
        grid-template-columns: 1fr;
      }

      .wide {
        grid-column: auto;
      }
    }
  `
})
export class InventoryMovementsPageComponent implements OnInit {
  private readonly fb = inject(FormBuilder);

  readonly movementTypes: InventoryMovementType[] = ['IN', 'OUT', 'RETURN', 'LOSS', 'ADJUSTMENT'];

  movements: InventoryMovement[] = [];
  materials: Material[] = [];
  projects: Project[] = [];
  loading = true;
  saving = false;
  editorOpen = false;
  errorMessage = '';

  readonly filtersForm = this.fb.nonNullable.group({
    search: [''],
    materialId: [''],
    type: ['' as InventoryMovementType | ''],
    dateFrom: [''],
    dateTo: ['']
  });

  readonly movementForm = this.fb.nonNullable.group({
    type: ['OUT' as InventoryMovementType],
    materialId: ['', Validators.required],
    projectId: [''],
    quantity: [1, [Validators.required, Validators.min(0.001)]],
    unitCost: [0, [Validators.required, Validators.min(0)]],
    movementDate: [new Date().toISOString().slice(0, 10), Validators.required],
    reason: ['']
  });

  constructor(
    private readonly inventoryService: InventoryService,
    private readonly materialService: MaterialService,
    private readonly projectService: ProjectService,
    private readonly authService: AuthService,
    private readonly apiErrorService: ApiErrorService,
    private readonly confirmDialog: ConfirmDialogService,
    private readonly toastService: ToastService,
    readonly language: LanguageService
  ) {}

  ngOnInit(): void {
    this.loadLookups();
    this.loadMovements();
  }

  get canCreate(): boolean {
    return this.authService.hasAnyRole(['ADMIN', 'SUPERVISOR', 'WAREHOUSE_MANAGER']);
  }

  get availableTypes(): InventoryMovementType[] {
    return this.authService.hasAnyRole(['ADMIN', 'WAREHOUSE_MANAGER']) ? this.movementTypes : ['OUT'];
  }

  get requiresProject(): boolean {
    const type = this.movementForm.controls.type.value;
    return type === 'OUT' || type === 'RETURN';
  }

  loadLookups(): void {
    this.materialService.findAll({ status: 'ACTIVE', size: 100, sort: 'name,asc' }).subscribe({
      next: (response) => (this.materials = response.data.content),
      error: (error) => (this.errorMessage = this.apiErrorService.message(error))
    });
    this.projectService.findAll({ size: 100, sort: 'name,asc' }).subscribe({
      next: (response) => (this.projects = response.data.content.filter((project) => project.status === 'IN_PROGRESS' || project.status === 'PLANNED')),
      error: (error) => (this.errorMessage = this.apiErrorService.message(error))
    });
  }

  loadMovements(): void {
    this.loading = true;
    this.inventoryService.findMovements(this.filtersForm.getRawValue()).subscribe({
      next: (response) => {
        this.movements = response.data.content;
        this.loading = false;
      },
      error: (error) => {
        this.errorMessage = this.apiErrorService.message(error);
        this.loading = false;
      }
    });
  }

  startCreate(): void {
    this.movementForm.reset({
      type: this.availableTypes[0],
      materialId: '',
      projectId: '',
      quantity: 1,
      unitCost: 0,
      movementDate: new Date().toISOString().slice(0, 10),
      reason: ''
    });
    this.editorOpen = true;
  }

  closeEditor(): void {
    this.editorOpen = false;
    this.errorMessage = '';
  }

  applySelectedMaterialCost(): void {
    const material = this.materials.find((item) => item.id === this.movementForm.controls.materialId.value);
    if (material && Number(this.movementForm.controls.unitCost.value) === 0) {
      this.movementForm.controls.unitCost.setValue(material.referenceCost);
    }
  }

  async saveMovement(): Promise<void> {
    if (this.movementForm.invalid) {
      this.movementForm.markAllAsTouched();
      return;
    }
    const value = this.movementForm.getRawValue();
    if (value.type === 'OUT' && !value.projectId) {
      this.errorMessage = 'Project is required for output movements.';
      return;
    }
    if ((value.type === 'LOSS' || value.type === 'ADJUSTMENT') && !value.reason.trim()) {
      this.errorMessage = 'Reason is required for this movement.';
      return;
    }
    const request: InventoryMovementRequest = {
      materialId: value.materialId,
      projectId: this.requiresProject ? value.projectId || null : null,
      quantity: Number(value.quantity),
      unitCost: Number(value.unitCost),
      reason: value.reason || null,
      movementDate: value.movementDate
    };
    if (value.type !== 'IN') {
      const material = this.materials.find((item) => item.id === value.materialId);
      const confirmed = await this.confirmDialog.confirm({
        title: 'Register stock movement',
        message: `${value.type} movement for ${material?.name ?? 'selected material'} will update inventory immediately.`,
        confirmText: 'Register movement',
        tone: 'warning'
      });
      if (!confirmed) {
        return;
      }
    }
    this.saving = true;
    this.inventoryService.register(value.type, request).pipe(finalize(() => (this.saving = false))).subscribe({
      next: () => {
        this.toastService.success('Movement registered', `${value.type} movement saved.`);
        this.closeEditor();
        this.loadMovements();
        this.loadLookups();
      },
      error: (error) => (this.errorMessage = this.apiErrorService.message(error))
    });
  }
}
