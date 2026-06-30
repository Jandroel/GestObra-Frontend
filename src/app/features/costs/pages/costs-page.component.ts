import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { ApiErrorService } from '../../../core/error/api-error.service';
import { LanguageService } from '../../../core/i18n/language.service';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { LoadingStateComponent } from '../../../shared/components/loading-state/loading-state.component';
import { MoneyCellComponent } from '../../../shared/components/money-cell/money-cell.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { ProjectStatus } from '../../projects/models/project.models';
import { BudgetUsageBarComponent } from '../components/budget-usage-bar.component';
import { CostCategorySummary, ExpenseCategory, ProjectCostSummary, ProjectExpense } from '../models/cost.models';
import { CostService } from '../services/cost.service';
import { ProjectExpenseService } from '../services/project-expense.service';

@Component({
  selector: 'app-costs-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, PageHeaderComponent, LoadingStateComponent, EmptyStateComponent, MoneyCellComponent, StatusBadgeComponent, BudgetUsageBarComponent],
  template: `
    <section class="page-content">
      <app-page-header title="Costs" eyebrow="Financial control" description="Budgets, actual cost, additional expenses and over-budget projects." />

      <form class="filters panel" [formGroup]="filtersForm" (ngSubmit)="loadCosts()">
        <div class="form-field">
          <label>Search</label>
          <input formControlName="search" placeholder="Project code or name">
        </div>
        <div class="form-field">
          <label>Status</label>
          <select formControlName="status">
            <option value="">All</option>
            <option *ngFor="let status of statuses" [value]="status">{{ language.status(status) }}</option>
          </select>
        </div>
        <button class="btn btn-secondary" type="submit"><i class="pi pi-filter"></i>Apply</button>
      </form>

      <app-loading-state *ngIf="loading" label="Loading costs" />

      <ng-container *ngIf="!loading">
        <section class="metrics">
          <article class="panel metric"><span>Estimated budget</span><strong><app-money-cell [value]="totals.estimated" /></strong></article>
          <article class="panel metric"><span>Actual cost</span><strong><app-money-cell [value]="totals.actual" /></strong></article>
          <article class="panel metric" [class.warning]="totals.remaining < 0"><span>Remaining</span><strong><app-money-cell [value]="totals.remaining" /></strong></article>
          <article class="panel metric danger"><span>Over budget</span><strong>{{ overBudget.length }}</strong></article>
        </section>

        <section class="grid">
          <article class="panel table-panel">
            <div class="section-head">
              <h2>Project costs</h2>
              <span>{{ costs.length }} projects</span>
            </div>
            <app-empty-state *ngIf="costs.length === 0" title="No costs found" message="Adjust filters to see project cost summaries." />
            <div class="table-scroll" *ngIf="costs.length > 0">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Project</th>
                    <th>Budget</th>
                    <th>Actual</th>
                    <th>Usage</th>
                    <th>Variance</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let item of costs">
                    <td><a [routerLink]="['/projects', item.projectId, 'costs']"><strong>{{ item.projectCode }}</strong><br>{{ item.projectName }}</a></td>
                    <td><app-money-cell [value]="item.estimatedBudget" /></td>
                    <td><app-money-cell [value]="item.actualCost" /></td>
                    <td><app-budget-usage-bar [usage]="item.budgetUsagePercentage" [overBudget]="item.isOverBudget" /></td>
                    <td [class.negative]="item.budgetVariance > 0"><app-money-cell [value]="item.budgetVariance" /></td>
                    <td><a class="btn btn-secondary icon-btn" [routerLink]="['/projects', item.projectId, 'costs']"><i class="pi pi-eye"></i></a></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </article>

          <aside class="side-stack">
            <article class="panel compact-panel">
              <div class="section-head">
                <h2>Additional expenses</h2>
                <span>By category</span>
              </div>
              <div class="category-list" *ngIf="categories.length > 0">
                <div class="category-row" *ngFor="let category of categories">
                  <div>
                    <strong>{{ label(category.category) }}</strong>
                    <small>{{ category.percentage | number:'1.0-2' }}%</small>
                  </div>
                  <app-money-cell [value]="category.amount" />
                </div>
              </div>
              <app-empty-state *ngIf="categories.length === 0" title="No expense categories" message="Additional expenses will appear here." />
            </article>

            <article class="panel compact-panel">
              <div class="section-head">
                <h2>Recent expenses</h2>
                <span>{{ recentExpenses.length }}</span>
              </div>
              <div class="expense-list" *ngIf="recentExpenses.length > 0">
                <article *ngFor="let expense of recentExpenses">
                  <div>
                    <strong>{{ expense.description }}</strong>
                    <small>{{ expense.project.code }} · {{ label(expense.category) }} · {{ expense.expenseDate }}</small>
                  </div>
                  <app-money-cell [value]="expense.amount" />
                </article>
              </div>
              <app-empty-state *ngIf="recentExpenses.length === 0" title="No expenses" message="Registered project expenses will appear here." />
            </article>

            <article class="panel compact-panel" *ngIf="overBudget.length > 0">
              <div class="section-head">
                <h2>Over budget</h2>
                <span>{{ overBudget.length }}</span>
              </div>
              <a class="over-row" *ngFor="let item of overBudget" [routerLink]="['/projects', item.projectId, 'costs']">
                <div>
                  <strong>{{ item.projectCode }}</strong>
                  <small>{{ item.projectName }}</small>
                </div>
                <span><app-money-cell [value]="item.budgetVariance" /></span>
              </a>
            </article>
          </aside>
        </section>
      </ng-container>

      <p class="field-error" *ngIf="errorMessage">{{ errorMessage }}</p>
    </section>
  `,
  styles: `
    .filters {
      display: grid;
      grid-template-columns: minmax(220px, 1fr) 190px auto;
      align-items: end;
      gap: 14px;
      padding: 16px;
    }

    select {
      min-height: 44px;
      border: 1px solid var(--color-border);
      border-radius: 8px;
      padding: 0 12px;
      background: #ffffff;
    }

    .metrics {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 14px;
    }

    .metric {
      display: grid;
      gap: 8px;
      padding: 18px;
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

    .warning strong,
    .negative {
      color: #854d0e;
    }

    .danger strong {
      color: var(--color-error);
    }

    .grid {
      display: grid;
      grid-template-columns: minmax(0, 1.6fr) minmax(320px, 0.8fr);
      gap: 16px;
      align-items: start;
    }

    .table-panel,
    .compact-panel {
      padding: 18px;
      overflow: hidden;
    }

    .section-head,
    .category-row,
    .expense-list article,
    .over-row {
      display: flex;
      justify-content: space-between;
      gap: 12px;
    }

    .section-head {
      align-items: center;
      margin-bottom: 12px;
    }

    h2 {
      margin: 0;
      font-size: 1rem;
    }

    .table-scroll {
      overflow-x: auto;
    }

    .icon-btn {
      width: 38px;
      min-height: 38px;
      padding: 0;
    }

    .side-stack,
    .category-list,
    .expense-list {
      display: grid;
      gap: 12px;
    }

    .category-row,
    .expense-list article,
    .over-row {
      align-items: center;
      border-bottom: 1px solid var(--color-border);
      padding: 10px 0;
    }

    .category-row:last-child,
    .expense-list article:last-child,
    .over-row:last-child {
      border-bottom: 0;
      padding-bottom: 0;
    }

    @media (max-width: 1180px) {
      .metrics,
      .grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }

    @media (max-width: 720px) {
      .filters,
      .metrics,
      .grid {
        grid-template-columns: 1fr;
      }
    }
  `
})
export class CostsPageComponent implements OnInit {
  private readonly fb = inject(FormBuilder);

  readonly statuses: ProjectStatus[] = ['PLANNED', 'IN_PROGRESS', 'PAUSED', 'COMPLETED', 'CANCELLED'];
  readonly categories: CostCategorySummary[] = [];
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

  costs: ProjectCostSummary[] = [];
  overBudget: ProjectCostSummary[] = [];
  recentExpenses: ProjectExpense[] = [];
  loading = true;
  errorMessage = '';

  readonly filtersForm = this.fb.nonNullable.group({
    search: [''],
    status: ['' as ProjectStatus | '']
  });

  constructor(
    private readonly costService: CostService,
    private readonly expenseService: ProjectExpenseService,
    private readonly apiErrorService: ApiErrorService,
    readonly language: LanguageService
  ) {}

  ngOnInit(): void {
    this.loadCosts();
  }

  get totals(): { estimated: number; actual: number; remaining: number } {
    const estimated = this.costs.reduce((sum, item) => sum + Number(item.estimatedBudget || 0), 0);
    const actual = this.costs.reduce((sum, item) => sum + Number(item.actualCost || 0), 0);
    return { estimated, actual, remaining: estimated - actual };
  }

  loadCosts(): void {
    this.loading = true;
    this.errorMessage = '';
    const filters = this.filtersForm.getRawValue();
    forkJoin({
      costs: this.costService.projectSummaries({ ...filters, size: 50 }),
      overBudget: this.costService.overBudgetProjects({ size: 8 }),
      categories: this.costService.categoriesSummary(),
      expenses: this.expenseService.findAll({ size: 8, sort: 'expenseDate,desc' })
    }).subscribe({
      next: ({ costs, overBudget, categories, expenses }) => {
        this.costs = costs.data.content;
        this.overBudget = overBudget.data.content;
        this.categories.splice(0, this.categories.length, ...categories.data);
        this.recentExpenses = expenses.data.content;
        this.loading = false;
      },
      error: (error) => {
        this.errorMessage = this.apiErrorService.message(error);
        this.loading = false;
      }
    });
  }

  label(category: string): string {
    return this.categoryLabels[category] ?? category;
  }
}
