import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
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
import { Supplier } from '../../suppliers/models/supplier.models';
import { SupplierService } from '../../suppliers/services/supplier.service';
import { Purchase, PurchaseItemRequest, PurchaseRequest, PurchaseStatus } from '../models/purchase.models';
import { PurchaseService } from '../services/purchase.service';

interface PurchaseLine {
  materialId: string;
  description: string;
  quantity: number;
  unitCost: number;
}

@Component({
  selector: 'app-purchases-page',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterLink,
    PageHeaderComponent,
    LoadingStateComponent,
    EmptyStateComponent,
    MoneyCellComponent,
    StatusBadgeComponent
  ],
  template: `
    <section class="page-content">
      <app-page-header title="Purchases" eyebrow="Procurement" description="Purchase orders, supplier totals and stock receiving.">
        <button class="btn btn-primary" type="button" *ngIf="canManage" (click)="startCreate()"><i class="pi pi-plus"></i>New purchase</button>
      </app-page-header>

      <form class="filters panel" [formGroup]="filtersForm" (ngSubmit)="loadPurchases()">
        <div class="form-field">
          <label>Search</label>
          <input formControlName="search" placeholder="Number, supplier or notes">
        </div>
        <div class="form-field">
          <label>Status</label>
          <select formControlName="status">
            <option value="">All</option>
            <option *ngFor="let status of statuses" [value]="status">{{ language.status(status) }}</option>
          </select>
        </div>
        <div class="form-field">
          <label>Supplier</label>
          <select formControlName="supplierId">
            <option value="">All</option>
            <option *ngFor="let supplier of suppliers" [value]="supplier.id">{{ supplier.name }}</option>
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

      <form class="panel editor" *ngIf="canManage && editorOpen" [formGroup]="purchaseForm" (ngSubmit)="savePurchase()">
        <div class="editor-head">
          <h2>{{ editingPurchase ? 'Edit purchase' : 'Create purchase' }}</h2>
          <button class="btn btn-secondary" type="button" (click)="closeEditor()">Cancel</button>
        </div>

        <div class="form-grid">
          <div class="form-field">
            <label>Number</label>
            <input formControlName="purchaseNumber">
          </div>
          <div class="form-field">
            <label>Date</label>
            <input type="date" formControlName="purchaseDate">
          </div>
          <div class="form-field">
            <label>Supplier</label>
            <select formControlName="supplierId">
              <option value="">Select supplier</option>
              <option *ngFor="let supplier of activeSuppliers" [value]="supplier.id">{{ supplier.name }}</option>
            </select>
          </div>
          <div class="form-field">
            <label>Project</label>
            <select formControlName="projectId">
              <option value="">Warehouse</option>
              <option *ngFor="let project of operationalProjects" [value]="project.id">{{ project.code }} - {{ project.name }}</option>
            </select>
          </div>
          <div class="form-field">
            <label>Status</label>
            <select formControlName="status">
              <option *ngFor="let status of editableStatuses" [value]="status">{{ language.status(status) }}</option>
            </select>
          </div>
          <div class="form-field">
            <label>Tax</label>
            <input type="number" min="0" step="0.01" formControlName="tax">
          </div>
          <div class="form-field wide">
            <label>Notes</label>
            <input formControlName="notes">
          </div>
        </div>

        <section class="items">
          <div class="items-head">
            <h3>Items</h3>
            <button class="btn btn-secondary" type="button" (click)="addItem()"><i class="pi pi-plus"></i>Add item</button>
          </div>
          <div class="item-row" *ngFor="let line of items; let index = index">
            <div class="form-field material-field">
              <label>Material</label>
              <select [(ngModel)]="line.materialId" [ngModelOptions]="{ standalone: true }" (ngModelChange)="applyMaterialToLine(line)">
                <option value="">Select material</option>
                <option *ngFor="let material of activeMaterials" [value]="material.id">{{ material.sku }} - {{ material.name }}</option>
              </select>
            </div>
            <div class="form-field">
              <label>Description</label>
              <input [(ngModel)]="line.description" [ngModelOptions]="{ standalone: true }">
            </div>
            <div class="form-field">
              <label>Quantity</label>
              <input type="number" min="0.001" step="0.001" [(ngModel)]="line.quantity" [ngModelOptions]="{ standalone: true }">
            </div>
            <div class="form-field">
              <label>Unit cost</label>
              <input type="number" min="0" step="0.01" [(ngModel)]="line.unitCost" [ngModelOptions]="{ standalone: true }">
            </div>
            <div class="line-total">
              <span>Total</span>
              <strong><app-money-cell [value]="lineTotal(line)" /></strong>
            </div>
            <button class="btn btn-secondary icon-only" type="button" [disabled]="items.length === 1" (click)="removeItem(index)"><i class="pi pi-trash"></i></button>
          </div>
        </section>

        <section class="totals">
          <div><span>Subtotal</span><strong><app-money-cell [value]="subtotal" /></strong></div>
          <div><span>Tax</span><strong><app-money-cell [value]="purchaseForm.controls.tax.value" /></strong></div>
          <div><span>Total</span><strong><app-money-cell [value]="total" /></strong></div>
        </section>

        <p class="field-error" *ngIf="errorMessage">{{ errorMessage }}</p>
        <button class="btn btn-primary" type="submit" [disabled]="saving"><i class="pi" [ngClass]="saving ? 'pi-spin pi-spinner' : 'pi-save'"></i>Save purchase</button>
      </form>

      <div class="panel table-panel">
        <app-loading-state *ngIf="loading" label="Loading purchases" />
        <app-empty-state *ngIf="!loading && purchases.length === 0" title="No purchases found" message="Create or adjust filters to see purchase records." />
        <div class="table-scroll" *ngIf="!loading && purchases.length > 0">
          <table class="data-table">
            <thead>
              <tr>
                <th>Number</th>
                <th>Supplier</th>
                <th>Project</th>
                <th>Date</th>
                <th>Status</th>
                <th>Total</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let purchase of purchases">
                <td><a [routerLink]="['/purchases', purchase.id]">{{ purchase.purchaseNumber }}</a></td>
                <td>{{ purchase.supplier.name }}</td>
                <td>{{ purchase.project?.code || 'Warehouse' }}</td>
                <td>{{ purchase.purchaseDate }}</td>
                <td><app-status-badge [value]="purchase.status" /></td>
                <td><app-money-cell [value]="purchase.total" /></td>
                <td class="actions">
                  <a class="btn btn-secondary" [routerLink]="['/purchases', purchase.id]"><i class="pi pi-eye"></i></a>
                  <button class="btn btn-secondary" type="button" *ngIf="canEdit(purchase)" (click)="startEdit(purchase)"><i class="pi pi-pencil"></i></button>
                  <button class="btn btn-secondary" type="button" *ngIf="canReceive(purchase)" (click)="receivePurchase(purchase)"><i class="pi pi-check-circle"></i></button>
                  <button class="btn btn-secondary" type="button" *ngIf="canCancel(purchase)" (click)="cancelPurchase(purchase)"><i class="pi pi-ban"></i></button>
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
      grid-template-columns: minmax(180px, 1fr) 150px minmax(200px, 1fr) 150px 150px auto;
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
    .items-head {
      display: flex;
      justify-content: space-between;
      gap: 12px;
    }

    h2,
    h3 {
      margin: 0;
      font-size: 1.05rem;
    }

    .form-grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 14px;
    }

    .wide {
      grid-column: span 2;
    }

    select {
      min-height: 44px;
      border: 1px solid var(--color-border);
      border-radius: 8px;
      padding: 0 12px;
      background: #ffffff;
    }

    .items {
      display: grid;
      gap: 12px;
    }

    .item-row {
      display: grid;
      grid-template-columns: minmax(220px, 1.25fr) minmax(180px, 1fr) 120px 120px 120px 40px;
      align-items: end;
      gap: 12px;
      padding: 12px;
      border: 1px solid var(--color-border);
      border-radius: 8px;
    }

    .line-total {
      display: grid;
      gap: 6px;
      min-height: 44px;
      align-content: center;
    }

    .line-total span,
    .totals span {
      color: var(--color-text-muted);
      font-weight: 800;
    }

    .icon-only {
      width: 40px;
      padding: 0;
    }

    .totals {
      display: flex;
      justify-content: flex-end;
      gap: 16px;
      flex-wrap: wrap;
    }

    .totals div {
      display: grid;
      gap: 6px;
      min-width: 150px;
      padding: 12px;
      border: 1px solid var(--color-border);
      border-radius: 8px;
      background: #f8fafc;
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

    @media (max-width: 1180px) {
      .filters,
      .form-grid,
      .item-row {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }

      .wide {
        grid-column: span 2;
      }
    }

    @media (max-width: 720px) {
      .filters,
      .form-grid,
      .item-row {
        grid-template-columns: 1fr;
      }

      .wide {
        grid-column: auto;
      }
    }
  `
})
export class PurchasesPageComponent implements OnInit {
  private readonly fb = inject(FormBuilder);

  readonly statuses: PurchaseStatus[] = ['DRAFT', 'ORDERED', 'RECEIVED', 'CANCELLED'];
  readonly editableStatuses: PurchaseStatus[] = ['DRAFT', 'ORDERED'];

  purchases: Purchase[] = [];
  suppliers: Supplier[] = [];
  projects: Project[] = [];
  materials: Material[] = [];
  items: PurchaseLine[] = [this.newLine()];
  loading = true;
  saving = false;
  editorOpen = false;
  editingPurchase: Purchase | null = null;
  errorMessage = '';

  readonly filtersForm = this.fb.nonNullable.group({
    search: [''],
    status: ['' as PurchaseStatus | ''],
    supplierId: [''],
    dateFrom: [''],
    dateTo: ['']
  });

  readonly purchaseForm = this.fb.nonNullable.group({
    supplierId: ['', Validators.required],
    projectId: [''],
    purchaseNumber: ['', Validators.required],
    purchaseDate: [new Date().toISOString().slice(0, 10), Validators.required],
    tax: [0, [Validators.required, Validators.min(0)]],
    notes: [''],
    status: ['DRAFT' as PurchaseStatus]
  });

  constructor(
    private readonly purchaseService: PurchaseService,
    private readonly supplierService: SupplierService,
    private readonly projectService: ProjectService,
    private readonly materialService: MaterialService,
    private readonly authService: AuthService,
    private readonly apiErrorService: ApiErrorService,
    readonly language: LanguageService,
    private readonly confirmDialog: ConfirmDialogService,
    private readonly toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.loadLookups();
    this.loadPurchases();
  }

  get canManage(): boolean {
    return this.authService.hasAnyRole(['ADMIN', 'MANAGER', 'WAREHOUSE_MANAGER']);
  }

  get activeSuppliers(): Supplier[] {
    return this.suppliers.filter((supplier) => supplier.status === 'ACTIVE');
  }

  get activeMaterials(): Material[] {
    return this.materials.filter((material) => material.status === 'ACTIVE');
  }

  get operationalProjects(): Project[] {
    return this.projects.filter((project) => project.status === 'PLANNED' || project.status === 'IN_PROGRESS' || project.status === 'PAUSED');
  }

  get subtotal(): number {
    return this.items.reduce((total, line) => total + this.lineTotal(line), 0);
  }

  get total(): number {
    return this.subtotal + Number(this.purchaseForm.controls.tax.value || 0);
  }

  loadLookups(): void {
    this.supplierService.findAll({ size: 100, sort: 'name,asc' }).subscribe({
      next: (response) => (this.suppliers = response.data.content),
      error: (error) => (this.errorMessage = this.apiErrorService.message(error))
    });
    this.projectService.findAll({ size: 100, sort: 'name,asc' }).subscribe({
      next: (response) => (this.projects = response.data.content),
      error: (error) => (this.errorMessage = this.apiErrorService.message(error))
    });
    this.materialService.findAll({ status: 'ACTIVE', size: 100, sort: 'name,asc' }).subscribe({
      next: (response) => (this.materials = response.data.content),
      error: (error) => (this.errorMessage = this.apiErrorService.message(error))
    });
  }

  loadPurchases(): void {
    this.loading = true;
    this.purchaseService.findAll(this.filtersForm.getRawValue()).subscribe({
      next: (response) => {
        this.purchases = response.data.content;
        this.loading = false;
      },
      error: (error) => {
        this.errorMessage = this.apiErrorService.message(error);
        this.loading = false;
      }
    });
  }

  startCreate(): void {
    this.editingPurchase = null;
    this.purchaseForm.reset({
      supplierId: '',
      projectId: '',
      purchaseNumber: '',
      purchaseDate: new Date().toISOString().slice(0, 10),
      tax: 0,
      notes: '',
      status: 'DRAFT'
    });
    this.items = [this.newLine()];
    this.editorOpen = true;
  }

  startEdit(purchase: Purchase): void {
    this.editingPurchase = purchase;
    this.purchaseForm.reset({
      supplierId: purchase.supplier.id,
      projectId: purchase.project?.id ?? '',
      purchaseNumber: purchase.purchaseNumber,
      purchaseDate: purchase.purchaseDate,
      tax: purchase.tax,
      notes: purchase.notes ?? '',
      status: purchase.status === 'RECEIVED' || purchase.status === 'CANCELLED' ? 'ORDERED' : purchase.status
    });
    this.items = purchase.items.map((item) => ({
      materialId: item.material.id,
      description: item.description ?? item.material.name,
      quantity: item.quantity,
      unitCost: item.unitCost
    }));
    this.editorOpen = true;
  }

  closeEditor(): void {
    this.editorOpen = false;
    this.editingPurchase = null;
    this.errorMessage = '';
  }

  addItem(): void {
    this.items = [...this.items, this.newLine()];
  }

  removeItem(index: number): void {
    if (this.items.length > 1) {
      this.items = this.items.filter((_, current) => current !== index);
    }
  }

  applyMaterialToLine(line: PurchaseLine): void {
    const material = this.materials.find((item) => item.id === line.materialId);
    if (!material) {
      return;
    }
    line.description = line.description || material.name;
    if (!line.unitCost) {
      line.unitCost = material.referenceCost;
    }
  }

  lineTotal(line: PurchaseLine): number {
    return Number(line.quantity || 0) * Number(line.unitCost || 0);
  }

  savePurchase(): void {
    if (this.purchaseForm.invalid || !this.hasValidItems()) {
      this.purchaseForm.markAllAsTouched();
      this.errorMessage = 'Complete the purchase header and at least one valid item.';
      return;
    }
    const request = this.buildRequest();
    const call = this.editingPurchase
      ? this.purchaseService.update(this.editingPurchase.id, request)
      : this.purchaseService.create(request);
    const wasEditing = Boolean(this.editingPurchase);
    this.saving = true;
    call.pipe(finalize(() => (this.saving = false))).subscribe({
      next: () => {
        this.closeEditor();
        this.toastService.success(wasEditing ? 'Purchase updated' : 'Purchase created');
        this.loadPurchases();
      },
      error: (error) => (this.errorMessage = this.apiErrorService.message(error))
    });
  }

  async receivePurchase(purchase: Purchase): Promise<void> {
    const confirmed = await this.confirmDialog.confirm({
      title: 'Receive purchase',
      message: `Purchase ${purchase.purchaseNumber} will be marked as received and its materials will enter stock.`,
      confirmText: 'Receive',
      tone: 'warning'
    });
    if (!confirmed) {
      return;
    }
    this.purchaseService.receive(purchase.id, { notes: purchase.notes ?? null }).subscribe({
      next: () => {
        this.toastService.success('Purchase received', purchase.purchaseNumber);
        this.loadPurchases();
      },
      error: (error) => (this.errorMessage = this.apiErrorService.message(error))
    });
  }

  async cancelPurchase(purchase: Purchase): Promise<void> {
    const confirmed = await this.confirmDialog.confirm({
      title: 'Cancel purchase',
      message: `Purchase ${purchase.purchaseNumber} will be marked as cancelled.`,
      confirmText: 'Cancel purchase',
      tone: 'danger'
    });
    if (!confirmed) {
      return;
    }
    this.purchaseService.cancel(purchase.id).subscribe({
      next: () => {
        this.toastService.success('Purchase cancelled', purchase.purchaseNumber);
        this.loadPurchases();
      },
      error: (error) => (this.errorMessage = this.apiErrorService.message(error))
    });
  }

  canEdit(purchase: Purchase): boolean {
    return this.canManage && (purchase.status === 'DRAFT' || purchase.status === 'ORDERED');
  }

  canReceive(purchase: Purchase): boolean {
    return this.canManage && purchase.status === 'ORDERED';
  }

  canCancel(purchase: Purchase): boolean {
    return this.canManage && (purchase.status === 'DRAFT' || purchase.status === 'ORDERED');
  }

  private newLine(): PurchaseLine {
    return { materialId: '', description: '', quantity: 1, unitCost: 0 };
  }

  private hasValidItems(): boolean {
    return this.items.length > 0 && this.items.every((line) => line.materialId && Number(line.quantity) > 0 && Number(line.unitCost) >= 0);
  }

  private buildRequest(): PurchaseRequest {
    const value = this.purchaseForm.getRawValue();
    const items: PurchaseItemRequest[] = this.items.map((line) => ({
      materialId: line.materialId,
      description: line.description || null,
      quantity: Number(line.quantity),
      unitCost: Number(line.unitCost)
    }));
    return {
      supplierId: value.supplierId,
      projectId: value.projectId || null,
      purchaseNumber: value.purchaseNumber,
      purchaseDate: value.purchaseDate,
      tax: Number(value.tax),
      notes: value.notes || null,
      status: value.status,
      items
    };
  }
}
