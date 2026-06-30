import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/services/auth.service';
import { ApiErrorService } from '../../core/error/api-error.service';
import { LanguageService } from '../../core/i18n/language.service';
import { LoadingStateComponent } from '../../shared/components/loading-state/loading-state.component';
import { MoneyCellComponent } from '../../shared/components/money-cell/money-cell.component';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import { BudgetUsageBarComponent } from '../costs/components/budget-usage-bar.component';
import { DashboardSummary, ProjectStatusSummary } from './models/dashboard.models';
import { DashboardService } from './services/dashboard.service';

interface KpiCard {
  label: string;
  value: string | number;
  icon: string;
  tone: 'primary' | 'success' | 'warning' | 'danger';
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, PageHeaderComponent, LoadingStateComponent, MoneyCellComponent, StatusBadgeComponent, BudgetUsageBarComponent],
  template: `
    <section class="page-content">
      <app-page-header [title]="language.t('nav.dashboard')" [eyebrow]="text('Operations', 'Operaciones')" [description]="welcomeText">
        <a class="btn btn-secondary" routerLink="/reports"><i class="pi pi-file"></i>{{ language.t('nav.reports') }}</a>
      </app-page-header>

      <app-loading-state *ngIf="loading" [label]="text('Loading dashboard', 'Cargando panel')" />

      <ng-container *ngIf="!loading && summary">
        <section class="kpi-grid">
          <article class="kpi-card" *ngFor="let card of kpis" [ngClass]="card.tone">
            <span><i class="pi" [ngClass]="card.icon"></i></span>
            <div>
              <strong>{{ card.value }}</strong>
              <p>{{ card.label }}</p>
            </div>
          </article>
        </section>

        <section class="dashboard-grid">
          <article class="panel chart-panel">
            <div class="section-head">
              <h2>Project status</h2>
              <a routerLink="/projects">View projects</a>
            </div>
            <div class="status-chart">
              <div class="status-row" *ngFor="let item of visibleStatuses(summary.projectStatusSummary)">
                <div class="status-label">
                  <app-status-badge [value]="item.status" />
                  <small>{{ projectCountLabel(item.count) }}</small>
                </div>
                <div class="bar"><span [style.width.%]="statusWidth(item)"></span></div>
              </div>
            </div>
          </article>

          <article class="panel cost-panel">
            <div class="section-head">
              <h2>Cost summary</h2>
              <a routerLink="/costs">View costs</a>
            </div>
            <dl>
              <dt>Estimated</dt><dd><app-money-cell [value]="summary.costSummary.estimatedBudgetTotal" /></dd>
              <dt>Actual</dt><dd><app-money-cell [value]="summary.costSummary.actualCostTotal" /></dd>
              <dt>Remaining</dt><dd [class.negative]="summary.costSummary.remainingBudgetTotal < 0"><app-money-cell [value]="summary.costSummary.remainingBudgetTotal" /></dd>
              <dt>Average usage</dt><dd>{{ summary.costSummary.averageBudgetUsagePercentage | number:'1.0-2' }}%</dd>
            </dl>
          </article>

          <article class="panel table-panel">
            <div class="section-head">
              <h2>Over budget</h2>
              <span>{{ summary.overBudgetProjects.length }}</span>
            </div>
            <div class="project-list" *ngIf="summary.overBudgetProjects.length > 0">
              <a *ngFor="let item of summary.overBudgetProjects" [routerLink]="['/projects', item.projectId, 'costs']">
                <div>
                  <strong>{{ item.projectCode }}</strong>
                  <small>{{ item.projectName }}</small>
                </div>
                <app-budget-usage-bar [usage]="item.budgetUsagePercentage" [overBudget]="item.isOverBudget" />
              </a>
            </div>
            <p class="muted" *ngIf="summary.overBudgetProjects.length === 0">No projects are over budget.</p>
          </article>

          <article class="panel table-panel">
            <div class="section-head">
              <h2>Alerts</h2>
              <span>{{ summary.inventoryAlerts.length + summary.taskAlerts.length }}</span>
            </div>
            <div class="alert-list">
              <article *ngFor="let alert of summary.inventoryAlerts.slice(0, 4)">
                <i class="pi pi-box"></i>
                <div>
                  <strong>{{ alert.sku }} · {{ alert.name }}</strong>
                  <small>
                    <span>{{ alert.currentStock }} / {{ alert.minimumStock }}</span>
                    <span>{{ language.status(alert.stockStatus) }}</span>
                  </small>
                </div>
              </article>
              <article *ngFor="let task of summary.taskAlerts.slice(0, 4)">
                <i class="pi pi-list-check"></i>
                <div>
                  <strong>{{ task.projectCode }} · {{ task.title }}</strong>
                  <small>
                    <span>{{ language.priority(task.priority) }}</span>
                    <span>{{ task.dueDate || text('No due date', 'Sin fecha') }}</span>
                  </small>
                </div>
              </article>
            </div>
            <p class="muted" *ngIf="summary.inventoryAlerts.length === 0 && summary.taskAlerts.length === 0">No active alerts.</p>
          </article>

          <article class="panel table-panel wide">
            <div class="section-head">
              <h2>Recent activity</h2>
              <span>{{ summary.recentActivity.length }}</span>
            </div>
            <div class="activity-list" *ngIf="summary.recentActivity.length > 0">
              <article *ngFor="let item of summary.recentActivity">
                <span class="activity-type">{{ language.activity(item.type) }}</span>
                <div>
                  <strong>{{ item.title }}</strong>
                  <small>
                    <span>{{ item.description || text('Updated', 'Actualizado') }}</span>
                    <span>{{ item.activityAt | date:'short' }}</span>
                  </small>
                </div>
              </article>
            </div>
            <p class="muted" *ngIf="summary.recentActivity.length === 0">Recent operational events will appear here.</p>
          </article>

          <article class="panel table-panel">
            <div class="section-head">
              <h2>Overdue projects</h2>
              <span>{{ summary.overdueProjects.length }}</span>
            </div>
            <a class="overdue-row" *ngFor="let item of summary.overdueProjects" [routerLink]="['/projects', item.projectId]">
              <div>
                <strong>{{ item.projectCode }}</strong>
                <small>{{ item.projectName }}</small>
              </div>
              <span>{{ item.budgetUsagePercentage | number:'1.0-2' }}%</span>
            </a>
            <p class="muted" *ngIf="summary.overdueProjects.length === 0">No overdue projects.</p>
          </article>
        </section>
      </ng-container>

      <p class="field-error" *ngIf="errorMessage">{{ errorMessage }}</p>
    </section>
  `,
  styles: `
    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 14px;
    }

    .kpi-card {
      display: flex;
      align-items: center;
      gap: 14px;
      min-height: 104px;
      border: 1px solid var(--color-border);
      border-radius: 8px;
      padding: 18px;
      background: #ffffff;
    }

    .kpi-card > span {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 42px;
      height: 42px;
      border-radius: 8px;
      background: rgba(29, 78, 216, 0.1);
      color: var(--color-primary);
      font-size: 1.15rem;
    }

    .kpi-card.success > span {
      background: rgba(22, 163, 74, 0.12);
      color: var(--color-success);
    }

    .kpi-card.warning > span {
      background: rgba(234, 179, 8, 0.16);
      color: #854d0e;
    }

    .kpi-card.danger > span {
      background: rgba(220, 38, 38, 0.12);
      color: var(--color-error);
    }

    .kpi-card strong {
      font-size: 1.55rem;
      line-height: 1;
    }

    .kpi-card p,
    small,
    .muted,
    .section-head span {
      margin: 6px 0 0;
      color: var(--color-text-muted);
      font-weight: 800;
    }

    .dashboard-grid {
      display: grid;
      grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
      gap: 16px;
      align-items: start;
    }

    .chart-panel,
    .cost-panel,
    .table-panel {
      padding: 18px;
      overflow: hidden;
    }

    .wide {
      grid-column: span 2;
    }

    .section-head,
    .project-list a,
    .overdue-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }

    .section-head {
      margin-bottom: 12px;
    }

    .section-head a {
      color: var(--color-primary);
      font-weight: 800;
    }

    h2 {
      margin: 0;
      font-size: 1rem;
    }

    .status-chart,
    .project-list,
    .alert-list,
    .activity-list {
      display: grid;
      gap: 12px;
    }

    .status-row {
      display: grid;
      grid-template-columns: 170px minmax(0, 1fr);
      gap: 12px;
      align-items: center;
    }

    .status-label {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 6px;
    }

    .bar {
      height: 10px;
      overflow: hidden;
      border-radius: 999px;
      background: var(--color-border);
    }

    .bar span {
      display: block;
      height: 100%;
      background: var(--color-primary);
    }

    dl {
      display: grid;
      grid-template-columns: 150px minmax(0, 1fr);
      gap: 12px;
      margin: 0;
    }

    dt {
      color: var(--color-text-muted);
      font-weight: 900;
    }

    dd {
      margin: 0;
      font-weight: 800;
    }

    .negative {
      color: var(--color-error);
    }

    .project-list a,
    .overdue-row,
    .activity-list article,
    .alert-list article {
      border-bottom: 1px solid var(--color-border);
      padding: 10px 0;
    }

    .project-list a:last-child,
    .overdue-row:last-child,
    .activity-list article:last-child,
    .alert-list article:last-child {
      border-bottom: 0;
      padding-bottom: 0;
    }

    .alert-list article,
    .activity-list article {
      display: flex;
      gap: 12px;
      align-items: center;
    }

    .alert-list div,
    .activity-list div {
      min-width: 0;
    }

    .alert-list strong,
    .activity-list strong {
      display: block;
      line-height: 1.35;
    }

    .alert-list small,
    .activity-list small {
      display: flex;
      flex-wrap: wrap;
      gap: 4px 8px;
      line-height: 1.35;
    }

    .alert-list i,
    .activity-type {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 36px;
      height: 36px;
      border-radius: 8px;
      background: var(--color-background-secondary);
      color: var(--color-primary);
      font-size: 0.78rem;
      font-weight: 900;
    }

    @media (max-width: 1180px) {
      .kpi-grid,
      .dashboard-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }

    @media (max-width: 760px) {
      .kpi-grid,
      .dashboard-grid,
      .status-row {
        grid-template-columns: 1fr;
      }

      .wide {
        grid-column: auto;
      }
    }
  `
})
export class DashboardComponent implements OnInit {
  summary: DashboardSummary | null = null;
  loading = true;
  errorMessage = '';

  constructor(
    private readonly dashboardService: DashboardService,
    private readonly authService: AuthService,
    private readonly apiErrorService: ApiErrorService,
    readonly language: LanguageService
  ) {}

  ngOnInit(): void {
    this.dashboardService.summary().subscribe({
      next: (response) => {
        this.summary = response.data;
        this.loading = false;
      },
      error: (error) => {
        this.errorMessage = this.apiErrorService.message(error);
        this.loading = false;
      }
    });
  }

  get welcomeText(): string {
    const user = this.authService.currentUserSnapshot();
    if (!user) {
      return this.text('Welcome to GestObra.', 'Bienvenido a GestObra.');
    }
    const role = this.language.role(user.roles[0] || 'USER');
    return this.language.current === 'es'
      ? `Bienvenido, ${user.fullName}. Rol activo: ${role}.`
      : `Welcome, ${user.fullName}. Active role: ${role}.`;
  }

  get kpis(): KpiCard[] {
    if (!this.summary) {
      return [];
    }
    const kpis = this.summary.kpis;
    return [
      { label: this.text('Active projects', 'Proyectos activos'), value: kpis.activeProjects, icon: 'pi-briefcase', tone: 'primary' },
      { label: this.text('Average progress', 'Avance promedio'), value: `${Number(kpis.averageProgress || 0).toFixed(0)}%`, icon: 'pi-chart-line', tone: 'success' },
      { label: this.text('Over budget', 'Sobre presupuesto'), value: kpis.overBudgetProjects, icon: 'pi-dollar', tone: kpis.overBudgetProjects > 0 ? 'danger' : 'success' },
      { label: this.text('Open alerts', 'Alertas abiertas'), value: kpis.lowStockMaterials + kpis.outOfStockMaterials + kpis.overdueTasks + kpis.criticalPendingTasks, icon: 'pi-bell', tone: 'warning' }
    ];
  }

  text(en: string, es: string): string {
    return this.language.current === 'es' ? es : en;
  }

  projectCountLabel(count: number): string {
    if (count === 1) {
      return this.text('1 project', '1 proyecto');
    }
    return `${count} ${this.text('projects', 'proyectos')}`;
  }

  visibleStatuses(statuses: ProjectStatusSummary[]): ProjectStatusSummary[] {
    return statuses.filter((item) => item.count > 0);
  }

  statusWidth(item: ProjectStatusSummary): number {
    const total = this.summary?.kpis.totalProjects ?? 0;
    return total === 0 ? 0 : (item.count / total) * 100;
  }
}
