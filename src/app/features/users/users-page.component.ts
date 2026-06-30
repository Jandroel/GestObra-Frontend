import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize, forkJoin, of, switchMap } from 'rxjs';
import { Role, User, UserCreateRequest, UserStatus, UserUpdateRequest } from '../../core/auth/models/auth.models';
import { AuthService } from '../../core/auth/services/auth.service';
import { RoleService } from '../../core/auth/services/role.service';
import { UserService } from '../../core/auth/services/user.service';
import { ApiErrorService } from '../../core/error/api-error.service';
import { LanguageService } from '../../core/i18n/language.service';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';
import { LoadingStateComponent } from '../../shared/components/loading-state/loading-state.component';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import { ConfirmDialogService } from '../../shared/services/confirm-dialog.service';
import { ToastService } from '../../shared/services/toast.service';

@Component({
  selector: 'app-users-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, PageHeaderComponent, LoadingStateComponent, EmptyStateComponent, StatusBadgeComponent],
  template: `
    <section class="page-content">
      <app-page-header
        title="Users"
        eyebrow="Security"
        description="System accounts, roles and access status."
      >
        <button class="btn btn-primary" type="button" *ngIf="canAdmin" (click)="startCreate()"><i class="pi pi-plus"></i>New user</button>
      </app-page-header>

      <form class="panel editor" *ngIf="canAdmin && editorOpen" [formGroup]="userForm" (ngSubmit)="saveUser()">
        <div class="editor-head">
          <div>
            <h2>{{ editingUser ? 'Edit user' : 'Create user' }}</h2>
            <p>{{ editingUser ? editingUser.email : 'Assign a role and temporary password.' }}</p>
          </div>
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
            <label>Email</label>
            <input type="email" formControlName="email">
          </div>
          <div class="form-field">
            <label>Phone</label>
            <input formControlName="phone">
          </div>
          <div class="form-field" *ngIf="!editingUser">
            <label>Temporary password</label>
            <input type="password" formControlName="password">
          </div>
          <div class="form-field">
            <label>Status</label>
            <select formControlName="status">
              <option *ngFor="let status of statuses" [value]="status">{{ language.status(status) }}</option>
            </select>
          </div>
        </div>

        <section class="roles-picker">
          <label>Roles</label>
          <div class="role-options">
            <label class="check-chip" *ngFor="let role of roles">
              <input
                type="checkbox"
                [checked]="isRoleSelected(role.id)"
                (change)="toggleRole(role.id, $any($event.target).checked)"
              >
              <span>{{ language.role(role.name) }}</span>
            </label>
          </div>
        </section>

        <p class="field-error" *ngIf="errorMessage">{{ errorMessage }}</p>
        <button class="btn btn-primary" type="submit" [disabled]="saving"><i class="pi" [ngClass]="saving ? 'pi-spin pi-spinner' : 'pi-save'"></i>Save user</button>
      </form>

      <div class="panel table-panel">
        <app-loading-state *ngIf="loading" label="Loading users" />
        <app-empty-state *ngIf="!loading && users.length === 0" title="No users found" message="User records will appear here when the API returns data." />

        <div class="table-scroll" *ngIf="!loading && users.length > 0">
          <table class="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Roles</th>
                <th>Status</th>
                <th>Last login</th>
                <th *ngIf="canAdmin">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let user of users">
                <td>
                  <strong>{{ user.fullName }}</strong>
                  <small *ngIf="user.phone">{{ user.phone }}</small>
                </td>
                <td>{{ user.email }}</td>
                <td>{{ roleNames(user) }}</td>
                <td><app-status-badge [value]="user.status" /></td>
                <td>{{ formatDate(user.lastLoginAt) }}</td>
                <td class="actions" *ngIf="canAdmin">
                  <button class="btn btn-secondary icon-btn" type="button" (click)="startEdit(user)" title="Edit"><i class="pi pi-pencil"></i></button>
                  <button class="btn btn-secondary icon-btn" type="button" (click)="toggleStatus(user)" [disabled]="user.id === currentUserId" title="Toggle status">
                    <i class="pi" [ngClass]="user.status === 'ACTIVE' ? 'pi-ban' : 'pi-check'"></i>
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

    h2,
    p {
      margin: 0;
    }

    h2 {
      font-size: 1.05rem;
    }

    p,
    small {
      color: var(--color-text-muted);
      font-weight: 800;
    }

    small {
      display: block;
      margin-top: 4px;
    }

    .form-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 14px;
    }

    select {
      min-height: 44px;
      border: 1px solid var(--color-border);
      border-radius: 8px;
      padding: 0 12px;
      background: #ffffff;
    }

    .roles-picker {
      display: grid;
      gap: 10px;
    }

    .roles-picker > label {
      font-weight: 900;
    }

    .role-options {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    .check-chip {
      min-height: 36px;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      border: 1px solid var(--color-border);
      border-radius: 8px;
      padding: 0 12px;
      background: #ffffff;
      font-weight: 800;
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

    .icon-btn {
      width: 38px;
      min-height: 38px;
      padding: 0;
    }

    @media (max-width: 900px) {
      .form-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }

    @media (max-width: 640px) {
      .form-grid,
      .editor-head {
        grid-template-columns: 1fr;
      }

      .editor-head {
        display: grid;
      }
    }
  `
})
export class UsersPageComponent implements OnInit {
  private readonly fb = inject(FormBuilder);

  readonly statuses: UserStatus[] = ['ACTIVE', 'INACTIVE', 'LOCKED'];

  users: User[] = [];
  roles: Role[] = [];
  loading = true;
  saving = false;
  editorOpen = false;
  editingUser: User | null = null;
  errorMessage = '';

  readonly userForm = this.fb.nonNullable.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: [''],
    password: [''],
    status: ['ACTIVE' as UserStatus, Validators.required],
    roleIds: this.fb.nonNullable.control<string[]>([])
  });

  constructor(
    private readonly userService: UserService,
    private readonly roleService: RoleService,
    private readonly authService: AuthService,
    private readonly apiErrorService: ApiErrorService,
    private readonly confirmDialog: ConfirmDialogService,
    private readonly toastService: ToastService,
    readonly language: LanguageService
  ) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  get canAdmin(): boolean {
    return this.authService.hasAnyRole(['ADMIN']);
  }

  get currentUserId(): string {
    return this.authService.currentUserSnapshot()?.id ?? '';
  }

  loadUsers(): void {
    this.loading = true;
    forkJoin({
      users: this.userService.findAll(0, 100),
      roles: this.roleService.findAll()
    }).subscribe({
      next: ({ users, roles }) => {
        this.users = users.data.content;
        this.roles = roles.data;
        this.loading = false;
      },
      error: (error) => {
        this.errorMessage = this.apiErrorService.message(error);
        this.loading = false;
      }
    });
  }

  startCreate(): void {
    this.editingUser = null;
    this.errorMessage = '';
    this.userForm.reset({
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      password: 'Demo1234!',
      status: 'ACTIVE',
      roleIds: []
    });
    this.editorOpen = true;
  }

  startEdit(user: User): void {
    this.editingUser = user;
    this.errorMessage = '';
    this.userForm.reset({
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      phone: user.phone ?? '',
      password: '',
      status: user.status,
      roleIds: this.roleIdsFor(user)
    });
    this.editorOpen = true;
  }

  closeEditor(): void {
    this.editorOpen = false;
    this.editingUser = null;
    this.errorMessage = '';
  }

  isRoleSelected(roleId: string): boolean {
    return this.userForm.controls.roleIds.value.includes(roleId);
  }

  toggleRole(roleId: string, checked: boolean): void {
    const current = this.userForm.controls.roleIds.value;
    const next = checked ? [...new Set([...current, roleId])] : current.filter((id) => id !== roleId);
    this.userForm.controls.roleIds.setValue(next);
  }

  saveUser(): void {
    this.errorMessage = '';
    if (this.userForm.invalid) {
      this.userForm.markAllAsTouched();
      this.errorMessage = 'Complete the required user fields.';
      return;
    }

    const value = this.userForm.getRawValue();
    if (value.roleIds.length === 0) {
      this.errorMessage = 'Select at least one role.';
      return;
    }

    if (!this.editingUser && value.password.length < 8) {
      this.errorMessage = 'Temporary password must have at least 8 characters.';
      return;
    }

    this.saving = true;
    if (this.editingUser) {
      const request: UserUpdateRequest = {
        firstName: value.firstName,
        lastName: value.lastName,
        email: value.email,
        phone: value.phone || null
      };
      forkJoin([
        this.userService.update(this.editingUser.id, request),
        this.userService.updateStatus(this.editingUser.id, { status: value.status }),
        this.userService.updateRoles(this.editingUser.id, { roleIds: value.roleIds })
      ]).pipe(finalize(() => (this.saving = false))).subscribe({
        next: () => {
          this.toastService.success('User updated', `${value.firstName} ${value.lastName}`);
          this.closeEditor();
          this.loadUsers();
        },
        error: (error) => (this.errorMessage = this.apiErrorService.message(error))
      });
      return;
    }

    const request: UserCreateRequest = {
      firstName: value.firstName,
      lastName: value.lastName,
      email: value.email,
      password: value.password,
      phone: value.phone || null,
      roleIds: value.roleIds
    };
    this.userService.create(request)
      .pipe(
        switchMap((response) => value.status === 'ACTIVE' ? of(response) : this.userService.updateStatus(response.data.id, { status: value.status })),
        finalize(() => (this.saving = false))
      )
      .subscribe({
        next: () => {
          this.toastService.success('User created', `${value.firstName} ${value.lastName}`);
          this.closeEditor();
          this.loadUsers();
        },
        error: (error) => (this.errorMessage = this.apiErrorService.message(error))
      });
  }

  async toggleStatus(user: User): Promise<void> {
    if (user.id === this.currentUserId) {
      this.errorMessage = 'You cannot deactivate your own active session user.';
      return;
    }
    const status: UserStatus = user.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    if (status === 'INACTIVE') {
      const confirmed = await this.confirmDialog.confirm({
        title: 'Deactivate user',
        message: `${user.firstName} ${user.lastName} will lose access to GestObra.`,
        confirmText: 'Deactivate',
        tone: 'warning'
      });
      if (!confirmed) {
        return;
      }
    }
    this.userService.updateStatus(user.id, { status }).subscribe({
      next: () => {
        this.toastService.success(status === 'ACTIVE' ? 'User activated' : 'User deactivated', `${user.firstName} ${user.lastName}`);
        this.loadUsers();
      },
      error: (error) => (this.errorMessage = this.apiErrorService.message(error))
    });
  }

  roleNames(user: User): string {
    return user.roles.map((role) => this.language.role(role)).join(', ');
  }

  formatDate(value?: string | null): string {
    return value ? value.replace('T', ' ').slice(0, 19) : 'Never';
  }

  private roleIdsFor(user: User): string[] {
    return user.roles
      .map((name) => this.roles.find((role) => role.name === name)?.id)
      .filter((id): id is string => Boolean(id));
  }
}
