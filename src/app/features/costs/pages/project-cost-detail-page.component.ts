import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { finalize, forkJoin } from 'rxjs';
import { AuthService } from '../../../core/auth/services/auth.service';
import { ApiErrorService } from '../../../core/error/api-error.service';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { LoadingStateComponent } from '../../../shared/components/loading-state/loading-state.component';
import { MoneyCellComponent } from '../../../shared/components/money-cell/money-cell.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { ConfirmDialogService } from '../../../shared/services/confirm-dialog.service';
import { ToastService } from '../../../shared/services/toast.service';
import { Project } from '../../projects/models/project.models';
import { ProjectService } from '../../projects/services/project.service';
import { BudgetUsageBarComponent } from '../components/budget-usage-bar.component';
import { ExpenseCategory, ProjectCostBreakdown, ProjectExpense, ProjectExpenseRequest } from '../models/cost.models';
import { CostService } from '../services/cost.service';
import { ProjectExpenseService } from '../services/project-expense.service';

@Component({
  selector: 'app-project-cost-detail-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, PageHeaderComponent, LoadingStateComponent, EmptyStateComponent, MoneyCellComponent, StatusBadgeComponent, BudgetUsageBarComponent],
  template: `
    <section class="page-content">
      <app-loading-state *ngIf="loading" label="Loading project costs" />

      <ng-container *ngIf="!loading && project && breakdown">
        <app-page-header [title]="project.name" eyebrow="Project costs" [description]="project.code">
          <a class="btn btn-secondary" [routerLink]="['/projects', project.id]"><i class="pi pi-arrow-left"></i>Back</a>
          <button class="btn btn-primary" type="button" *ngIf="canEditExpenses" (click)="startCreate()"><i class="pi pi-plus"></i>New expense</button>
        </app-page-header>

        <section class="metrics">
          <article class="panel metric"><span>Estimated budget</span><strong><app-money-cell [value]="breakdown.summary.estimatedBudget" /></strong></article>
          <article class="panel metric"><span>Actual cost</span><strong><app-money-cell [value]="breakdown.summary.actualCost" /></strong></article>
          <article class="panel metric" [class.warning]="breakdown.summary.remainingBudget < 0"><span>Remaining</span><strong><app-money-cell [value]="breakdown.summary.remainingBudget" /></strong></article>
          <article class="panel metric usage">
            <span>Budget usage</span>
            <app-budget-usage-bar [usage]="breakdown.summary.budgetUsagePercentage" [overBudget]="breakdown.summary.isOverBudget" />
          </article>
        </section>

        <section class="grid">
          <article class="panel breakdown-card">
            <div class="section-head">
              <h2>Cost breakdown</h2>
              <app-status-badge [value]="breakdown.summary.isOverBudget ? 'OVER_BUDGET' : 'ON_BUDGET'" />
            </div>
            <div class="breakdown-list">
              <div class="breakdown-row" *ngFor="let category of breakdown.categories">
                <div class="category-summary">
                  <strong>{{ label(category.category) }}</strong>
                  <small>{{ category.percentage | number:'1.0-2' }}%</small>
                </div>
                <app-money-cell [value]="category.amount" />
              </div>
            </div>
          </article>

          <article class="panel editor" *ngIf="canEditExpenses && editorOpen" [formGroup]="expenseForm">
            <div class="section-head">
              <h2>{{ editingExpense ? 'Edit expense' : 'Create expense' }}</h2>
              <button class="btn btn-secondary" type="button" (click)="closeEditor()">Cancel</button>
            </div>
            <form class="form-grid" (ngSubmit)="saveExpense()">
              <div class="form-field">
                <label>Category</label>
                <select formControlName="category">
                  <option *ngFor="let category of expenseCategories" [value]="category">{{ label(category) }}</option>
                </select>
              </div>
              <div class="form-field">
                <label>Amount</label>
                <input type="number" min="0.01" step="0.01" formControlName="amount">
                <span class="field-error" *ngIf="expenseForm.controls.amount.touched && expenseForm.controls.amount.invalid">Amount must be greater than 0.</span>
              </div>
              <div class="form-field">
                <label>Date</label>
                <input type="date" formControlName="expenseDate">
              </div>
              <div class="form-field wide">
                <label>Description</label>
                <input formControlName="description" placeholder="Expense detail">
                <span class="field-error" *ngIf="expenseForm.controls.description.touched && expenseForm.controls.description.invalid">Description is required.</span>
              </div>
              <button class="btn btn-primary" type="submit" [disabled]="saving"><i class="pi" [ngClass]="saving ? 'pi-spin pi-spinner' : 'pi-save'"></i>Save expense</button>
            </form>
          </article>

          <article class="panel table-panel expenses-panel">
            <div class="section-head">
              <h2>Additional expenses</h2>
              <span>{{ expenses.length }}</span>
            </div>
            <app-empty-state *ngIf="expenses.length === 0" title="No expenses" message="Manual expenses for this project will appear here." />
            <div class="table-scroll" *ngIf="expenses.length > 0">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Category</th>
                    <th>Description</th>
                    <th>Amount</th>
                    <th *ngIf="canEditExpenses">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let expense of expenses">
                    <td>{{ expense.expenseDate }}</td>
                    <td><span class="category-badge">{{ label(expense.category) }}</span></td>
                    <td>{{ expense.description }}</td>
                    <td><app-money-cell [value]="expense.amount" /></td>
                    <td class="actions" *ngIf="canEditExpenses">
                      <button class="btn btn-secondary" type="button" (click)="startEdit(expense)"><i class="pi pi-pencil"></i></button>
                      <button class="btn btn-danger" type="button" (click)="deleteExpense(expense)"><i class="pi pi-trash"></i></button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </article>

          <article class="panel table-panel">
            <div class="section-head">
              <h2>Recent purchases</h2>
              <span>{{ breakdown.recentPurchases.length }}</span>
            </div>
            <app-empty-state *ngIf="breakdown.recentPurchases.length === 0" title="No purchases" message="Received project purchases will appear here." />
            <div class="table-scroll" *ngIf="breakdown.recentPurchases.length > 0">
              <table class="data-table">
                <thead><tr><th>Number</th><th>Date</th><th>Status</th><th>Total</th></tr></thead>
                <tbody>
                  <tr *ngFor="let purchase of breakdown.recentPurchases">
                    <td>{{ purchase.purchaseNumber }}</td>
                    <td>{{ purchase.purchaseDate }}</td>
                    <td><app-status-badge [value]="purchase.status" /></td>
                    <td><app-money-cell [value]="purchase.total" /></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </article>

          <article class="panel table-panel">
            <div class="section-head">
              <h2>Recent inventory cost</h2>
              <span>{{ breakdown.recentInventoryMovements.length }}</span>
            </div>
            <app-empty-state *ngIf="breakdown.recentInventoryMovements.length === 0" title="No movements" message="OUT and LOSS movements will contribute to project cost." />
            <div class="table-scroll" *ngIf="breakdown.recentInventoryMovements.length > 0">
              <table class="data-table">
                <thead><tr><th>Date</th><th>Material</th><th>Type</th><th>Total</th></tr></thead>
                <tbody>
                  <tr *ngFor="let movement of breakdown.recentInventoryMovements">
                    <td>{{ movement.movementDate }}</td>
                    <td>{{ movement.material.sku }}<br><strong>{{ movement.material.name }}</strong></td>
                    <td><app-status-badge [value]="movement.type" /></td>
                    <td><app-money-cell [value]="movement.totalCost" /></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </article>
        </section>
      </ng-container>

      <p class="field-error" *ngIf="errorMessage">{{ errorMessage }}</p>
    </section>
  `,
  styles: `
    .metrics {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 14px;
    }

    .metric,
    .breakdown-card,
    .editor,
    .table-panel {
      padding: 18px;
      overflow: hidden;
    }

    .metric {
      display: grid;
      align-content: center;
      gap: 8px;
    }

    .metric span,
    .section-head span,
    small {
      color: var(--color-text-muted);
      font-weight: 800;
    }

    .metric strong {
      font-size: 1.55rem;
    }

    .warning strong {
      color: var(--color-error);
    }

    .grid {
      display: grid;
      grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
      gap: 16px;
      align-items: start;
    }

    .expenses-panel {
      grid-column: span 2;
    }

    .section-head,
    .breakdown-row,
    .actions {
      display: flex;
      gap: 12px;
    }

    .section-head,
    .breakdown-row {
      align-items: center;
      justify-content: space-between;
    }

    .section-head {
      margin-bottom: 12px;
    }

    h2 {
      margin: 0;
      font-size: 1rem;
    }

    .breakdown-list {
      display: grid;
      gap: 12px;
    }

    .category-summary {
      display: flex;
      flex-wrap: wrap;
      align-items: baseline;
      gap: 4px 8px;
      min-width: 0;
    }

    .category-badge {
      display: inline-flex;
      align-items: center;
      min-height: 24px;
      border-radius: 999px;
      padding: 0 10px;
      background: var(--color-background-secondary);
      color: var(--color-text-muted);
      font-size: 0.78rem;
      font-weight: 800;
      white-space: nowrap;
    }

    .breakdown-row {
      border-bottom: 1px solid var(--color-border);
      padding-bottom: 10px;
    }

    .breakdown-row:last-child {
      border-bottom: 0;
      padding-bottom: 0;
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

    .table-scroll {
      overflow-x: auto;
    }

    .actions .btn {
      width: 38px;
      min-height: 38px;
      padding: 0;
    }

    @media (max-width: 1120px) {
      .metrics,
      .grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }

    @media (max-width: 760px) {
      .metrics,
      .grid,
      .form-grid {
        grid-template-columns: 1fr;
      }

      .expenses-panel,
      .wide {
        grid-column: auto;
      }
    }
  `
})
export class ProjectCostDetailPageComponent implements OnInit {
  private readonly fb = inject(FormBuilder);

  readonly expenseCategories: ExpenseCategory[] = ['LABOR', 'MATERIAL', 'EQUIPMENT', 'TRANSPORT', 'SERVICE', 'ADMINISTRATIVE', 'PERMIT', 'OTHER'];
  readonly categoryLabels: Record<ExpenseCategory | string, string> = {
    LABOR: 'Labor',
    MATERIAL: 'Material',
    EQUIPMENT: 'Equipment',
    TRANSPORT: 'Transport',
    SERVICE: 'Service',
    ADMINISTRATIVE: 'Administrative',
    PERMIT: 'Permit',
    OTHER: 'Other',
    PURCHASES: 'Purchases',
    INVENTORY: 'Inventory',
    ADDITIONAL_EXPENSES: 'Additional expenses'
  };

  projectId = '';
  project: Project | null = null;
  breakdown: ProjectCostBreakdown | null = null;
  expenses: ProjectExpense[] = [];
  loading = true;
  saving = false;
  editorOpen = false;
  editingExpense: ProjectExpense | null = null;
  errorMessage = '';

  readonly expenseForm = this.fb.nonNullable.group({
    category: ['OTHER' as ExpenseCategory, Validators.required],
    description: ['', Validators.required],
    amount: [0, [Validators.required, Validators.min(0.01)]],
    expenseDate: [new Date().toISOString().slice(0, 10), Validators.required]
  });

  constructor(
    private readonly route: ActivatedRoute,
    private readonly projectService: ProjectService,
    private readonly costService: CostService,
    private readonly expenseService: ProjectExpenseService,
    private readonly authService: AuthService,
    private readonly apiErrorService: ApiErrorService,
    private readonly confirmDialog: ConfirmDialogService,
    private readonly toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.projectId = this.route.snapshot.paramMap.get('id') ?? '';
    if (!this.projectId) {
      this.errorMessage = 'Project id is missing.';
      this.loading = false;
      return;
    }
    this.loadData();
  }

  get canEditExpenses(): boolean {
    if (this.authService.hasAnyRole(['ADMIN'])) {
      return true;
    }
    return this.authService.hasAnyRole(['MANAGER']) && this.project?.status !== 'COMPLETED' && this.project?.status !== 'CANCELLED';
  }

  loadData(): void {
    this.loading = true;
    this.errorMessage = '';
    forkJoin({
      project: this.projectService.findById(this.projectId),
      breakdown: this.costService.projectBreakdown(this.projectId),
      expenses: this.expenseService.findAll({ projectId: this.projectId, size: 25, sort: 'expenseDate,desc' })
    }).subscribe({
      next: ({ project, breakdown, expenses }) => {
        this.project = project.data;
        this.breakdown = breakdown.data;
        this.expenses = expenses.data.content;
        this.loading = false;
      },
      error: (error) => {
        this.errorMessage = this.apiErrorService.message(error);
        this.loading = false;
      }
    });
  }

  startCreate(): void {
    this.editingExpense = null;
    this.expenseForm.reset({
      category: 'OTHER',
      description: '',
      amount: 0,
      expenseDate: new Date().toISOString().slice(0, 10)
    });
    this.errorMessage = '';
    this.editorOpen = true;
  }

  startEdit(expense: ProjectExpense): void {
    this.editingExpense = expense;
    this.expenseForm.reset({
      category: expense.category,
      description: expense.description,
      amount: expense.amount,
      expenseDate: expense.expenseDate
    });
    this.errorMessage = '';
    this.editorOpen = true;
  }

  closeEditor(): void {
    this.editorOpen = false;
    this.editingExpense = null;
    this.errorMessage = '';
  }

  saveExpense(): void {
    if (this.expenseForm.invalid) {
      this.expenseForm.markAllAsTouched();
      return;
    }
    const value = this.expenseForm.getRawValue();
    const request: ProjectExpenseRequest = {
      category: value.category,
      description: value.description.trim(),
      amount: Number(value.amount),
      expenseDate: value.expenseDate
    };
    const wasEditing = Boolean(this.editingExpense);
    const call = this.editingExpense
      ? this.expenseService.update(this.editingExpense.id, request)
      : this.expenseService.create(this.projectId, request);
    this.saving = true;
    call.pipe(finalize(() => (this.saving = false))).subscribe({
      next: () => {
        this.toastService.success(wasEditing ? 'Expense updated' : 'Expense created', request.description);
        this.closeEditor();
        this.loadData();
      },
      error: (error) => (this.errorMessage = this.apiErrorService.message(error))
    });
  }

  async deleteExpense(expense: ProjectExpense): Promise<void> {
    const confirmed = await this.confirmDialog.confirm({
      title: 'Delete expense',
      message: `Expense "${expense.description}" will be permanently removed.`,
      confirmText: 'Delete expense',
      tone: 'danger'
    });
    if (!confirmed) {
      return;
    }
    this.expenseService.delete(expense.id).subscribe({
      next: () => {
        this.toastService.success('Expense deleted', expense.description);
        this.loadData();
      },
      error: (error) => (this.errorMessage = this.apiErrorService.message(error))
    });
  }

  label(category: string): string {
    return this.categoryLabels[category] ?? category;
  }
}
