import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { finalize, forkJoin, of } from 'rxjs';
import { ApiResponse, Permission, Role } from '../../core/auth/models/auth.models';
import { AuthService } from '../../core/auth/services/auth.service';
import { RoleService } from '../../core/auth/services/role.service';
import { ApiErrorService } from '../../core/error/api-error.service';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';
import { LoadingStateComponent } from '../../shared/components/loading-state/loading-state.component';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { ConfirmDialogService } from '../../shared/services/confirm-dialog.service';
import { ToastService } from '../../shared/services/toast.service';

interface PermissionGroup {
  module: string;
  permissions: Permission[];
}

@Component({
  selector: 'app-roles-page',
  standalone: true,
  imports: [CommonModule, PageHeaderComponent, LoadingStateComponent, EmptyStateComponent],
  template: `
    <section class="page-content">
      <app-page-header
        title="Roles"
        eyebrow="Authorization"
        description="Role definitions and permission groups."
      />

      <section class="panel editor" *ngIf="canAdmin && editingRole">
        <div class="editor-head">
          <div>
            <h2>Edit permissions: {{ editingRole.name }}</h2>
            <p>{{ selectedPermissionIds.size }} selected permissions</p>
          </div>
          <div class="actions">
            <button class="btn btn-secondary" type="button" (click)="cancelEdit()">Cancel</button>
            <button class="btn btn-primary" type="button" (click)="savePermissions()" [disabled]="saving">
              <i class="pi" [ngClass]="saving ? 'pi-spin pi-spinner' : 'pi-save'"></i>Save permissions
            </button>
          </div>
        </div>

        <div class="permission-groups">
          <article class="permission-group" *ngFor="let group of permissionGroups">
            <h3>{{ group.module }}</h3>
            <div class="permission-options">
              <label class="check-chip" *ngFor="let permission of group.permissions">
                <input
                  type="checkbox"
                  [checked]="isPermissionSelected(permission.id)"
                  (change)="togglePermission(permission.id, $any($event.target).checked)"
                >
                <span>{{ permission.code }}</span>
              </label>
            </div>
          </article>
        </div>
      </section>

      <div class="roles-grid">
        <app-loading-state *ngIf="loading" label="Loading roles" />
        <app-empty-state *ngIf="!loading && roles.length === 0" title="No roles found" message="Role records will appear here when the API returns data." />

        <article class="panel role-card" *ngFor="let role of roles">
          <div class="role-head">
            <div>
              <h2>{{ role.name }}</h2>
              <p>{{ role.description }}</p>
            </div>
            <button class="btn btn-secondary icon-btn" type="button" *ngIf="canAdmin" (click)="startEdit(role)" title="Edit permissions">
              <i class="pi pi-pencil"></i>
            </button>
          </div>
          <div class="permissions">
            <span *ngFor="let permission of sortedPermissions(role).slice(0, 18)">{{ permission.code }}</span>
            <span *ngIf="role.permissions.length > 18">+{{ role.permissions.length - 18 }} more</span>
          </div>
        </article>
      </div>

      <p class="field-error" *ngIf="errorMessage">{{ errorMessage }}</p>
    </section>
  `,
  styles: `
    .roles-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 16px;
    }

    .role-card,
    .editor {
      display: grid;
      gap: 16px;
      padding: 18px;
    }

    .role-head,
    .editor-head {
      display: flex;
      justify-content: space-between;
      gap: 12px;
      align-items: flex-start;
    }

    h2,
    h3,
    p {
      margin: 0;
    }

    h2 {
      font-size: 1rem;
    }

    h3 {
      font-size: 0.9rem;
    }

    p {
      margin-top: 6px;
      color: var(--color-text-muted);
    }

    .permissions,
    .permission-options {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    .permissions span,
    .check-chip {
      min-height: 28px;
      display: inline-flex;
      align-items: center;
      border-radius: 999px;
      padding: 0 10px;
      background: var(--color-background-secondary);
      color: var(--color-text-muted);
      font-size: 0.76rem;
      font-weight: 800;
    }

    .check-chip {
      min-height: 36px;
      gap: 8px;
      border: 1px solid var(--color-border);
      background: #ffffff;
      color: var(--color-text);
    }

    .permission-groups {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 14px;
    }

    .permission-group {
      display: grid;
      gap: 10px;
      padding: 14px;
      border: 1px solid var(--color-border);
      border-radius: 8px;
      background: #ffffff;
    }

    .actions {
      display: flex;
      gap: 8px;
    }

    .icon-btn {
      width: 38px;
      min-height: 38px;
      padding: 0;
    }

    @media (max-width: 900px) {
      .roles-grid,
      .permission-groups {
        grid-template-columns: 1fr;
      }
    }

    @media (max-width: 640px) {
      .role-head,
      .editor-head,
      .actions {
        display: grid;
      }
    }
  `
})
export class RolesPageComponent implements OnInit {
  roles: Role[] = [];
  allPermissions: Permission[] = [];
  loading = true;
  saving = false;
  editingRole: Role | null = null;
  selectedPermissionIds = new Set<string>();
  errorMessage = '';

  constructor(
    private readonly roleService: RoleService,
    private readonly authService: AuthService,
    private readonly apiErrorService: ApiErrorService,
    private readonly confirmDialog: ConfirmDialogService,
    private readonly toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.loadRoles();
  }

  get canAdmin(): boolean {
    return this.authService.hasAnyRole(['ADMIN']);
  }

  get permissionGroups(): PermissionGroup[] {
    const groups = new Map<string, Permission[]>();
    this.allPermissions.forEach((permission) => {
      const values = groups.get(permission.module) ?? [];
      values.push(permission);
      groups.set(permission.module, values);
    });
    return [...groups.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([module, permissions]) => ({
        module,
        permissions: permissions.sort((a, b) => a.code.localeCompare(b.code))
      }));
  }

  loadRoles(): void {
    this.loading = true;
    const permissions$ = this.canAdmin
      ? this.roleService.findPermissions()
      : of(this.emptyPermissionsResponse());
    forkJoin({
      roles: this.roleService.findAll(),
      permissions: permissions$
    }).subscribe({
      next: ({ roles, permissions }) => {
        this.roles = roles.data;
        this.allPermissions = permissions.data;
        this.loading = false;
      },
      error: (error) => {
        this.errorMessage = this.apiErrorService.message(error);
        this.loading = false;
      }
    });
  }

  startEdit(role: Role): void {
    this.editingRole = role;
    this.errorMessage = '';
    this.selectedPermissionIds = new Set(role.permissions.map((permission) => permission.id));
  }

  cancelEdit(): void {
    this.editingRole = null;
    this.selectedPermissionIds = new Set<string>();
    this.errorMessage = '';
  }

  isPermissionSelected(permissionId: string): boolean {
    return this.selectedPermissionIds.has(permissionId);
  }

  togglePermission(permissionId: string, checked: boolean): void {
    const next = new Set(this.selectedPermissionIds);
    if (checked) {
      next.add(permissionId);
    } else {
      next.delete(permissionId);
    }
    this.selectedPermissionIds = next;
  }

  async savePermissions(): Promise<void> {
    if (!this.editingRole) {
      return;
    }
    if (this.selectedPermissionIds.size === 0) {
      this.errorMessage = 'Select at least one permission.';
      return;
    }
    const role = this.editingRole;
    const confirmed = await this.confirmDialog.confirm({
      title: 'Update permissions',
      message: `Permissions for ${role.name} will be replaced with the selected set.`,
      confirmText: 'Save permissions',
      tone: 'warning'
    });
    if (!confirmed) {
      return;
    }
    this.saving = true;
    this.roleService.updateRolePermissions(role.id, [...this.selectedPermissionIds])
      .pipe(finalize(() => (this.saving = false)))
      .subscribe({
        next: () => {
          this.toastService.success('Permissions updated', role.name);
          this.cancelEdit();
          this.loadRoles();
        },
        error: (error) => (this.errorMessage = this.apiErrorService.message(error))
      });
  }

  sortedPermissions(role: Role): Permission[] {
    return [...role.permissions].sort((a, b) => a.code.localeCompare(b.code));
  }

  private emptyPermissionsResponse(): ApiResponse<Permission[]> {
    return {
      timestamp: new Date().toISOString(),
      status: 200,
      message: 'Permissions not requested',
      data: [],
      traceId: ''
    };
  }
}
