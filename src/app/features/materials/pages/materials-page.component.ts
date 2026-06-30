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
import { StockBadgeComponent } from '../../../shared/components/stock-badge/stock-badge.component';
import { ConfirmDialogService } from '../../../shared/services/confirm-dialog.service';
import { ToastService } from '../../../shared/services/toast.service';
import { LowStockMaterial, Material, MaterialRequest, MaterialStatus, MaterialUnit, StockStatus } from '../models/material.models';
import { MaterialService } from '../services/material.service';

@Component({
  selector: 'app-materials-page',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    PageHeaderComponent,
    StatusBadgeComponent,
    StockBadgeComponent,
    LoadingStateComponent,
    EmptyStateComponent,
    MoneyCellComponent
  ],
  template: `
    <section class="page-content">
      <app-page-header title="Materials" eyebrow="Warehouse" description="Material catalog, costs and stock thresholds.">
        <button class="btn btn-primary" type="button" *ngIf="canManage" (click)="startCreate()"><i class="pi pi-plus"></i>New material</button>
      </app-page-header>

      <section class="alerts panel" *ngIf="lowStock.length > 0">
        <strong>{{ lowStock.length }} stock alerts</strong>
        <span *ngFor="let item of lowStock.slice(0, 4)">{{ item.sku }}: {{ item.currentStock }} / {{ item.minimumStock }} {{ language.unit(item.unit) }}</span>
      </section>

      <form class="filters panel" [formGroup]="filtersForm" (ngSubmit)="loadMaterials()">
        <div class="form-field">
          <label>Search</label>
          <input formControlName="search" placeholder="SKU, name or category">
        </div>
        <div class="form-field">
          <label>Status</label>
          <select formControlName="status">
            <option value="">All</option>
            <option *ngFor="let status of statuses" [value]="status">{{ language.status(status) }}</option>
          </select>
        </div>
        <div class="form-field">
          <label>Unit</label>
          <select formControlName="unit">
            <option value="">All</option>
            <option *ngFor="let unit of units" [value]="unit">{{ language.unit(unit) }}</option>
          </select>
        </div>
        <div class="form-field">
          <label>Stock</label>
          <select formControlName="stockStatus">
            <option value="">All</option>
            <option *ngFor="let stock of stockStatuses" [value]="stock">{{ language.status(stock) }}</option>
          </select>
        </div>
        <button class="btn btn-secondary" type="submit"><i class="pi pi-filter"></i>Apply</button>
      </form>

      <form class="panel editor" *ngIf="canManage && editorOpen" [formGroup]="materialForm" (ngSubmit)="saveMaterial()">
        <div class="editor-head">
          <h2>{{ editingMaterial ? 'Edit material' : 'Create material' }}</h2>
          <button class="btn btn-secondary" type="button" (click)="closeEditor()">Cancel</button>
        </div>
        <div class="form-grid">
          <div class="form-field">
            <label>SKU</label>
            <input formControlName="sku">
            <span class="field-error" *ngIf="materialForm.controls.sku.touched && materialForm.controls.sku.invalid">SKU is required.</span>
          </div>
          <div class="form-field">
            <label>Name</label>
            <input formControlName="name">
            <span class="field-error" *ngIf="materialForm.controls.name.touched && materialForm.controls.name.invalid">Name is required.</span>
          </div>
          <div class="form-field">
            <label>Category</label>
            <input formControlName="category">
          </div>
          <div class="form-field">
            <label>Unit</label>
            <select formControlName="unit">
              <option *ngFor="let unit of units" [value]="unit">{{ language.unit(unit) }}</option>
            </select>
          </div>
          <div class="form-field">
            <label>Minimum stock</label>
            <input type="number" min="0" step="0.001" formControlName="minimumStock">
          </div>
          <div class="form-field">
            <label>Reference cost</label>
            <input type="number" min="0" step="0.01" formControlName="referenceCost">
          </div>
          <div class="form-field">
            <label>Status</label>
            <select formControlName="status">
              <option *ngFor="let status of statuses" [value]="status">{{ language.status(status) }}</option>
            </select>
          </div>
          <div class="form-field wide">
            <label>Description</label>
            <input formControlName="description">
          </div>
        </div>
        <p class="field-error" *ngIf="errorMessage">{{ errorMessage }}</p>
        <button class="btn btn-primary" type="submit" [disabled]="saving"><i class="pi" [ngClass]="saving ? 'pi-spin pi-spinner' : 'pi-save'"></i>Save material</button>
      </form>

      <div class="panel table-panel">
        <app-loading-state *ngIf="loading" label="Loading materials" />
        <p class="field-error list-error" *ngIf="errorMessage && !editorOpen">{{ errorMessage }}</p>
        <app-empty-state *ngIf="!loading && !errorMessage && materials.length === 0" title="No materials found" message="Create or adjust filters to see inventory records." />
        <div class="table-scroll" *ngIf="!loading && materials.length > 0">
          <table class="data-table">
            <thead>
              <tr>
                <th>Material</th>
                <th>Category</th>
                <th>Stock</th>
                <th>Min.</th>
                <th>Cost</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let material of materials">
                <td><a [routerLink]="['/materials', material.id]"><strong>{{ material.sku }}</strong><br>{{ material.name }}</a></td>
                <td>{{ material.category || 'Not set' }}</td>
                <td><app-stock-badge [value]="material.stockStatus" /><br><small>{{ material.currentStock }} {{ language.unit(material.unit) }}</small></td>
                <td>{{ material.minimumStock }} {{ language.unit(material.unit) }}</td>
                <td><app-money-cell [value]="material.referenceCost" /></td>
                <td><app-status-badge [value]="material.status" /></td>
                <td class="actions">
                  <a class="btn btn-secondary" [routerLink]="['/materials', material.id]"><i class="pi pi-eye"></i></a>
                  <a class="btn btn-secondary" [routerLink]="['/materials', material.id, 'kardex']"><i class="pi pi-history"></i></a>
                  <button class="btn btn-secondary" type="button" *ngIf="canManage" (click)="startEdit(material)"><i class="pi pi-pencil"></i></button>
                  <button class="btn btn-secondary" type="button" *ngIf="canManage" (click)="toggleStatus(material)">
                    <i class="pi" [ngClass]="material.status === 'ACTIVE' ? 'pi-ban' : 'pi-check'"></i>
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
    .alerts {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 10px;
      padding: 14px 16px;
      border-color: rgba(234, 179, 8, 0.34);
      background: #fffbeb;
    }

    .alerts span {
      color: #854d0e;
      font-weight: 700;
    }

    .filters {
      display: grid;
      grid-template-columns: minmax(220px, 1fr) repeat(3, 160px) auto;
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

    .list-error {
      margin: 12px 14px;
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
export class MaterialsPageComponent implements OnInit {
  private readonly fb = inject(FormBuilder);

  readonly units: MaterialUnit[] = ['UNIT', 'KG', 'M', 'M2', 'M3', 'BAG', 'BOX', 'LITER', 'GALLON', 'TON'];
  readonly statuses: MaterialStatus[] = ['ACTIVE', 'INACTIVE'];
  readonly stockStatuses: StockStatus[] = ['NORMAL', 'LOW_STOCK', 'OUT_OF_STOCK'];

  materials: Material[] = [];
  lowStock: LowStockMaterial[] = [];
  loading = true;
  saving = false;
  editorOpen = false;
  editingMaterial: Material | null = null;
  errorMessage = '';

  readonly filtersForm = this.fb.nonNullable.group({
    search: [''],
    status: ['' as MaterialStatus | ''],
    unit: ['' as MaterialUnit | ''],
    stockStatus: ['' as StockStatus | '']
  });

  readonly materialForm = this.fb.nonNullable.group({
    sku: ['', Validators.required],
    name: ['', Validators.required],
    description: [''],
    category: [''],
    unit: ['UNIT' as MaterialUnit, Validators.required],
    minimumStock: [0, [Validators.required, Validators.min(0)]],
    referenceCost: [0, [Validators.required, Validators.min(0)]],
    status: ['ACTIVE' as MaterialStatus]
  });

  constructor(
    private readonly materialService: MaterialService,
    private readonly authService: AuthService,
    private readonly apiErrorService: ApiErrorService,
    private readonly confirmDialog: ConfirmDialogService,
    private readonly toastService: ToastService,
    readonly language: LanguageService
  ) {}

  ngOnInit(): void {
    this.loadMaterials();
    this.loadLowStock();
  }

  get canManage(): boolean {
    return this.authService.hasAnyRole(['ADMIN', 'WAREHOUSE_MANAGER']);
  }

  loadMaterials(): void {
    this.loading = true;
    this.errorMessage = '';
    this.materialService.findAll(this.filtersForm.getRawValue()).subscribe({
      next: (response) => {
        this.materials = response.data.content;
        this.loading = false;
      },
      error: (error) => {
        this.errorMessage = this.apiErrorService.message(error);
        this.loading = false;
      }
    });
  }

  loadLowStock(): void {
    this.materialService.lowStock().subscribe({
      next: (response) => (this.lowStock = response.data),
      error: (error) => (this.errorMessage = this.apiErrorService.message(error))
    });
  }

  startCreate(): void {
    this.editingMaterial = null;
    this.materialForm.reset({
      sku: '',
      name: '',
      description: '',
      category: '',
      unit: 'UNIT',
      minimumStock: 0,
      referenceCost: 0,
      status: 'ACTIVE'
    });
    this.editorOpen = true;
  }

  startEdit(material: Material): void {
    this.editingMaterial = material;
    this.materialForm.reset({
      sku: material.sku,
      name: material.name,
      description: material.description ?? '',
      category: material.category ?? '',
      unit: material.unit,
      minimumStock: material.minimumStock,
      referenceCost: material.referenceCost,
      status: material.status
    });
    this.editorOpen = true;
  }

  closeEditor(): void {
    this.editorOpen = false;
    this.editingMaterial = null;
    this.errorMessage = '';
  }

  saveMaterial(): void {
    if (this.materialForm.invalid) {
      this.materialForm.markAllAsTouched();
      return;
    }
    const value = this.materialForm.getRawValue();
    const request: MaterialRequest = {
      ...value,
      description: value.description || null,
      category: value.category || null,
      minimumStock: Number(value.minimumStock),
      referenceCost: Number(value.referenceCost)
    };
    const wasEditing = Boolean(this.editingMaterial);
    const call = this.editingMaterial
      ? this.materialService.update(this.editingMaterial.id, request)
      : this.materialService.create(request);
    this.saving = true;
    call.pipe(finalize(() => (this.saving = false))).subscribe({
      next: () => {
        this.toastService.success(wasEditing ? 'Material updated' : 'Material created', request.name);
        this.closeEditor();
        this.loadMaterials();
        this.loadLowStock();
      },
      error: (error) => (this.errorMessage = this.apiErrorService.message(error))
    });
  }

  async toggleStatus(material: Material): Promise<void> {
    const status: MaterialStatus = material.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    if (status === 'INACTIVE') {
      const confirmed = await this.confirmDialog.confirm({
        title: 'Deactivate material',
        message: `${material.sku} - ${material.name} will no longer be available for new operations.`,
        confirmText: 'Deactivate',
        tone: 'warning'
      });
      if (!confirmed) {
        return;
      }
    }
    this.materialService.updateStatus(material.id, status).subscribe({
      next: () => {
        this.toastService.success(status === 'ACTIVE' ? 'Material activated' : 'Material deactivated', material.name);
        this.loadMaterials();
        this.loadLowStock();
      },
      error: (error) => (this.errorMessage = this.apiErrorService.message(error))
    });
  }
}
