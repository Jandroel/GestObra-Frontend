import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../../core/auth/services/auth.service';
import { ApiErrorService } from '../../../core/error/api-error.service';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { LoadingStateComponent } from '../../../shared/components/loading-state/loading-state.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { ConfirmDialogService } from '../../../shared/services/confirm-dialog.service';
import { ToastService } from '../../../shared/services/toast.service';
import { Supplier, SupplierRequest, SupplierStatus } from '../models/supplier.models';
import { SupplierService } from '../services/supplier.service';

@Component({
  selector: 'app-suppliers-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, PageHeaderComponent, StatusBadgeComponent, LoadingStateComponent, EmptyStateComponent],
  template: `
    <section class="page-content">
      <app-page-header title="Suppliers" eyebrow="Procurement" description="Supplier contacts, status and purchase history.">
        <button class="btn btn-primary" type="button" *ngIf="canManage" (click)="startCreate()"><i class="pi pi-plus"></i>New supplier</button>
      </app-page-header>

      <form class="filters panel" [formGroup]="filtersForm" (ngSubmit)="loadSuppliers()">
        <div class="form-field">
          <label>Search</label>
          <input formControlName="search" placeholder="Name, document or contact">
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

      <form class="panel editor" *ngIf="canManage && editorOpen" [formGroup]="supplierForm" (ngSubmit)="saveSupplier()">
        <div class="editor-head">
          <h2>{{ editingSupplier ? 'Edit supplier' : 'Create supplier' }}</h2>
          <button class="btn btn-secondary" type="button" (click)="closeEditor()">Cancel</button>
        </div>
        <div class="form-grid">
          <div class="form-field">
            <label>Name</label>
            <input formControlName="name">
            <span class="field-error" *ngIf="supplierForm.controls.name.touched && supplierForm.controls.name.invalid">Name is required.</span>
          </div>
          <div class="form-field">
            <label>Document</label>
            <input formControlName="documentNumber">
          </div>
          <div class="form-field">
            <label>Email</label>
            <input formControlName="email">
            <span class="field-error" *ngIf="supplierForm.controls.email.touched && supplierForm.controls.email.invalid">Enter a valid email.</span>
          </div>
          <div class="form-field">
            <label>Phone</label>
            <input formControlName="phone">
          </div>
          <div class="form-field">
            <label>Contact</label>
            <input formControlName="contactName">
          </div>
          <div class="form-field">
            <label>Status</label>
            <select formControlName="status">
              <option *ngFor="let status of statuses" [value]="status">{{ status }}</option>
            </select>
          </div>
          <div class="form-field wide">
            <label>Address</label>
            <input formControlName="address">
          </div>
        </div>
        <p class="field-error" *ngIf="errorMessage">{{ errorMessage }}</p>
        <button class="btn btn-primary" type="submit" [disabled]="saving"><i class="pi" [ngClass]="saving ? 'pi-spin pi-spinner' : 'pi-save'"></i>Save supplier</button>
      </form>

      <div class="panel table-panel">
        <app-loading-state *ngIf="loading" label="Loading suppliers" />
        <app-empty-state *ngIf="!loading && suppliers.length === 0" title="No suppliers found" message="Create or adjust filters to see supplier records." />
        <div class="table-scroll" *ngIf="!loading && suppliers.length > 0">
          <table class="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Document</th>
                <th>Contact</th>
                <th>Purchases</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let supplier of suppliers">
                <td><a [routerLink]="['/suppliers', supplier.id]">{{ supplier.name }}</a></td>
                <td>{{ supplier.documentNumber || 'Not set' }}</td>
                <td>{{ supplier.contactName || supplier.email || supplier.phone || 'Not set' }}</td>
                <td>{{ supplier.purchaseCount }}<br><small>{{ supplier.lastPurchaseDate || 'No purchases' }}</small></td>
                <td><app-status-badge [value]="supplier.status" /></td>
                <td class="actions">
                  <a class="btn btn-secondary" [routerLink]="['/suppliers', supplier.id]"><i class="pi pi-eye"></i></a>
                  <button class="btn btn-secondary" type="button" *ngIf="canManage" (click)="startEdit(supplier)"><i class="pi pi-pencil"></i></button>
                  <button class="btn btn-secondary" type="button" *ngIf="canManage" (click)="toggleStatus(supplier)">
                    <i class="pi" [ngClass]="supplier.status === 'ACTIVE' ? 'pi-ban' : 'pi-check'"></i>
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
      grid-template-columns: minmax(220px, 1fr) 180px auto;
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
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 14px;
    }

    .wide {
      grid-column: span 3;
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

    @media (max-width: 820px) {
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
export class SuppliersPageComponent implements OnInit {
  private readonly fb = inject(FormBuilder);

  readonly statuses: SupplierStatus[] = ['ACTIVE', 'INACTIVE'];

  suppliers: Supplier[] = [];
  loading = true;
  saving = false;
  editorOpen = false;
  editingSupplier: Supplier | null = null;
  errorMessage = '';

  readonly filtersForm = this.fb.nonNullable.group({
    search: [''],
    status: ['' as SupplierStatus | '']
  });

  readonly supplierForm = this.fb.nonNullable.group({
    name: ['', Validators.required],
    documentNumber: [''],
    email: ['', Validators.email],
    phone: [''],
    address: [''],
    contactName: [''],
    status: ['ACTIVE' as SupplierStatus]
  });

  constructor(
    private readonly supplierService: SupplierService,
    private readonly authService: AuthService,
    private readonly apiErrorService: ApiErrorService,
    private readonly confirmDialog: ConfirmDialogService,
    private readonly toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.loadSuppliers();
  }

  get canManage(): boolean {
    return this.authService.hasAnyRole(['ADMIN', 'MANAGER', 'WAREHOUSE_MANAGER']);
  }

  loadSuppliers(): void {
    this.loading = true;
    this.supplierService.findAll(this.filtersForm.getRawValue()).subscribe({
      next: (response) => {
        this.suppliers = response.data.content;
        this.loading = false;
      },
      error: (error) => {
        this.errorMessage = this.apiErrorService.message(error);
        this.loading = false;
      }
    });
  }

  startCreate(): void {
    this.editingSupplier = null;
    this.supplierForm.reset({ name: '', documentNumber: '', email: '', phone: '', address: '', contactName: '', status: 'ACTIVE' });
    this.editorOpen = true;
  }

  startEdit(supplier: Supplier): void {
    this.editingSupplier = supplier;
    this.supplierForm.reset({
      name: supplier.name,
      documentNumber: supplier.documentNumber ?? '',
      email: supplier.email ?? '',
      phone: supplier.phone ?? '',
      address: supplier.address ?? '',
      contactName: supplier.contactName ?? '',
      status: supplier.status
    });
    this.editorOpen = true;
  }

  closeEditor(): void {
    this.editorOpen = false;
    this.editingSupplier = null;
    this.errorMessage = '';
  }

  saveSupplier(): void {
    if (this.supplierForm.invalid) {
      this.supplierForm.markAllAsTouched();
      return;
    }
    const value = this.supplierForm.getRawValue();
    const request: SupplierRequest = {
      ...value,
      documentNumber: value.documentNumber || null,
      email: value.email || null,
      phone: value.phone || null,
      address: value.address || null,
      contactName: value.contactName || null
    };
    const wasEditing = Boolean(this.editingSupplier);
    const call = this.editingSupplier
      ? this.supplierService.update(this.editingSupplier.id, request)
      : this.supplierService.create(request);
    this.saving = true;
    call.pipe(finalize(() => (this.saving = false))).subscribe({
      next: () => {
        this.toastService.success(wasEditing ? 'Supplier updated' : 'Supplier created', request.name);
        this.closeEditor();
        this.loadSuppliers();
      },
      error: (error) => (this.errorMessage = this.apiErrorService.message(error))
    });
  }

  async toggleStatus(supplier: Supplier): Promise<void> {
    const status: SupplierStatus = supplier.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    if (status === 'INACTIVE') {
      const confirmed = await this.confirmDialog.confirm({
        title: 'Deactivate supplier',
        message: `${supplier.name} will no longer be available for new purchases.`,
        confirmText: 'Deactivate',
        tone: 'warning'
      });
      if (!confirmed) {
        return;
      }
    }
    this.supplierService.updateStatus(supplier.id, status).subscribe({
      next: () => {
        this.toastService.success(status === 'ACTIVE' ? 'Supplier activated' : 'Supplier deactivated', supplier.name);
        this.loadSuppliers();
      },
      error: (error) => (this.errorMessage = this.apiErrorService.message(error))
    });
  }
}
