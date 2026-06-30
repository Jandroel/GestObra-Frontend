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
import { Client, ClientRequest, ClientStatus } from '../models/client.models';
import { ClientService } from '../services/client.service';

@Component({
  selector: 'app-clients-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, PageHeaderComponent, StatusBadgeComponent, LoadingStateComponent, EmptyStateComponent],
  template: `
    <section class="page-content">
      <app-page-header title="Clients" eyebrow="Commercial" description="Client records, contacts and project activity.">
        <button class="btn btn-primary" type="button" *ngIf="canManage" (click)="startCreate()">
          <i class="pi pi-plus"></i>
          New client
        </button>
      </app-page-header>

      <form class="filters panel" [formGroup]="filtersForm" (ngSubmit)="loadClients()">
        <div class="form-field">
          <label for="client-search">Search</label>
          <input id="client-search" formControlName="search" placeholder="Name, document or contact">
        </div>
        <div class="form-field">
          <label for="client-status">Status</label>
          <select id="client-status" formControlName="status">
            <option value="">All</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>
        </div>
        <button class="btn btn-secondary" type="submit"><i class="pi pi-filter"></i>Apply</button>
      </form>

      <form class="panel editor" *ngIf="canManage && editorOpen" [formGroup]="clientForm" (ngSubmit)="saveClient()">
        <div class="editor-head">
          <h2>{{ editingClient ? 'Edit client' : 'Create client' }}</h2>
          <button class="btn btn-secondary" type="button" (click)="closeEditor()">Cancel</button>
        </div>
        <div class="form-grid">
          <div class="form-field">
            <label>Name</label>
            <input formControlName="name">
            <span class="field-error" *ngIf="clientForm.controls.name.touched && clientForm.controls.name.invalid">Name is required.</span>
          </div>
          <div class="form-field">
            <label>Document</label>
            <input formControlName="documentNumber">
          </div>
          <div class="form-field">
            <label>Email</label>
            <input formControlName="email">
            <span class="field-error" *ngIf="clientForm.controls.email.touched && clientForm.controls.email.invalid">Enter a valid email.</span>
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
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </div>
          <div class="form-field wide">
            <label>Address</label>
            <input formControlName="address">
          </div>
        </div>
        <p class="field-error" *ngIf="errorMessage">{{ errorMessage }}</p>
        <button class="btn btn-primary" type="submit" [disabled]="saving">
          <i class="pi" [ngClass]="saving ? 'pi-spin pi-spinner' : 'pi-save'"></i>
          Save client
        </button>
      </form>

      <div class="panel table-panel">
        <app-loading-state *ngIf="loading" label="Loading clients" />
        <app-empty-state *ngIf="!loading && clients.length === 0" title="No clients found" message="Create or adjust filters to see client records." />
        <div class="table-scroll" *ngIf="!loading && clients.length > 0">
          <table class="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Document</th>
                <th>Contact</th>
                <th>Projects</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let client of clients">
                <td><a [routerLink]="['/clients', client.id]">{{ client.name }}</a></td>
                <td>{{ client.documentNumber || 'Not set' }}</td>
                <td>{{ client.contactName || client.email || client.phone || 'Not set' }}</td>
                <td>{{ client.activeProjectCount }} active / {{ client.projectCount }} total</td>
                <td><app-status-badge [value]="client.status" /></td>
                <td class="actions">
                  <a class="btn btn-secondary" [routerLink]="['/clients', client.id]"><i class="pi pi-eye"></i></a>
                  <button class="btn btn-secondary" type="button" *ngIf="canManage" (click)="startEdit(client)"><i class="pi pi-pencil"></i></button>
                  <button class="btn btn-secondary" type="button" *ngIf="canManage" (click)="toggleStatus(client)">
                    <i class="pi" [ngClass]="client.status === 'ACTIVE' ? 'pi-ban' : 'pi-check'"></i>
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
      align-items: center;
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
export class ClientsPageComponent implements OnInit {
  private readonly fb = inject(FormBuilder);

  clients: Client[] = [];
  loading = true;
  saving = false;
  editorOpen = false;
  editingClient: Client | null = null;
  errorMessage = '';

  readonly filtersForm = this.fb.nonNullable.group({
    search: [''],
    status: ['' as ClientStatus | '']
  });

  readonly clientForm = this.fb.nonNullable.group({
    name: ['', Validators.required],
    documentNumber: [''],
    email: ['', Validators.email],
    phone: [''],
    address: [''],
    contactName: [''],
    status: ['ACTIVE' as ClientStatus]
  });

  constructor(
    private readonly clientService: ClientService,
    private readonly authService: AuthService,
    private readonly apiErrorService: ApiErrorService,
    private readonly confirmDialog: ConfirmDialogService,
    private readonly toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.loadClients();
  }

  get canManage(): boolean {
    return this.authService.hasAnyRole(['ADMIN', 'MANAGER']);
  }

  loadClients(): void {
    this.loading = true;
    this.clientService.findAll(this.filtersForm.getRawValue()).subscribe({
      next: (response) => {
        this.clients = response.data.content;
        this.loading = false;
      },
      error: (error) => {
        this.errorMessage = this.apiErrorService.message(error);
        this.loading = false;
      }
    });
  }

  startCreate(): void {
    this.editingClient = null;
    this.clientForm.reset({ name: '', documentNumber: '', email: '', phone: '', address: '', contactName: '', status: 'ACTIVE' });
    this.editorOpen = true;
  }

  startEdit(client: Client): void {
    this.editingClient = client;
    this.clientForm.reset({
      name: client.name,
      documentNumber: client.documentNumber ?? '',
      email: client.email ?? '',
      phone: client.phone ?? '',
      address: client.address ?? '',
      contactName: client.contactName ?? '',
      status: client.status
    });
    this.editorOpen = true;
  }

  closeEditor(): void {
    this.editorOpen = false;
    this.editingClient = null;
    this.errorMessage = '';
  }

  saveClient(): void {
    if (this.clientForm.invalid) {
      this.clientForm.markAllAsTouched();
      return;
    }
    const request = this.clientForm.getRawValue() as ClientRequest;
    const wasEditing = Boolean(this.editingClient);
    const call = this.editingClient
      ? this.clientService.update(this.editingClient.id, request)
      : this.clientService.create(request);
    this.saving = true;
    call.pipe(finalize(() => (this.saving = false))).subscribe({
      next: () => {
        this.toastService.success(wasEditing ? 'Client updated' : 'Client created', request.name);
        this.closeEditor();
        this.loadClients();
      },
      error: (error) => (this.errorMessage = this.apiErrorService.message(error))
    });
  }

  async toggleStatus(client: Client): Promise<void> {
    const status: ClientStatus = client.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    if (status === 'INACTIVE') {
      const confirmed = await this.confirmDialog.confirm({
        title: 'Deactivate client',
        message: `${client.name} will no longer be available for new project operations.`,
        confirmText: 'Deactivate',
        tone: 'warning'
      });
      if (!confirmed) {
        return;
      }
    }
    this.clientService.updateStatus(client.id, status).subscribe({
      next: () => {
        this.toastService.success(status === 'ACTIVE' ? 'Client activated' : 'Client deactivated', client.name);
        this.loadClients();
      },
      error: (error) => (this.errorMessage = this.apiErrorService.message(error))
    });
  }
}
