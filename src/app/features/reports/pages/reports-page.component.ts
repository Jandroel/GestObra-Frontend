import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { finalize, Observable } from 'rxjs';
import { ApiResponse } from '../../../core/auth/models/auth.models';
import { AuthService } from '../../../core/auth/services/auth.service';
import { ApiErrorService } from '../../../core/error/api-error.service';
import { LoadingStateComponent } from '../../../shared/components/loading-state/loading-state.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { Project } from '../../projects/models/project.models';
import { ProjectService } from '../../projects/services/project.service';
import { ReportColumn, ReportTableComponent } from '../components/report-table.component';
import { ReportExportResponse, ReportFilters, ReportType } from '../models/report.models';
import { ReportService } from '../services/report.service';

interface ReportOption {
  value: ReportType;
  label: string;
  description: string;
}

@Component({
  selector: 'app-reports-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, PageHeaderComponent, LoadingStateComponent, ReportTableComponent],
  template: `
    <section class="page-content">
      <app-page-header [title]="project ? 'Project reports' : 'Reports'" eyebrow="Analytics" [description]="project ? project.name : currentReport.description">
        <a class="btn btn-secondary" *ngIf="project" [routerLink]="['/projects', project.id]"><i class="pi pi-arrow-left"></i>Back</a>
        <button class="btn btn-primary" type="button" *ngIf="canExport" (click)="exportReport()" [disabled]="exporting"><i class="pi" [ngClass]="exporting ? 'pi-spin pi-spinner' : 'pi-download'"></i>Export</button>
      </app-page-header>

      <form class="filters panel" [formGroup]="filtersForm" (ngSubmit)="loadReport()">
        <div class="form-field">
          <label>Report</label>
          <select formControlName="reportType" (change)="onReportChange()">
            <option *ngFor="let item of availableReports" [value]="item.value">{{ item.label }}</option>
          </select>
        </div>
        <div class="form-field" *ngIf="!routeProjectId">
          <label>Project</label>
          <select formControlName="projectId">
            <option value="">All</option>
            <option *ngFor="let item of projects" [value]="item.id">{{ item.code }} · {{ item.name }}</option>
          </select>
        </div>
        <div class="form-field" *ngIf="statusOptions.length > 0">
          <label>Status</label>
          <select formControlName="status">
            <option value="">All</option>
            <option *ngFor="let item of statusOptions" [value]="item">{{ item }}</option>
          </select>
        </div>
        <div class="form-field" *ngIf="priorityOptions.length > 0">
          <label>Priority</label>
          <select formControlName="priority">
            <option value="">All</option>
            <option *ngFor="let item of priorityOptions" [value]="item">{{ item }}</option>
          </select>
        </div>
        <div class="form-field" *ngIf="showsCategory">
          <label>Category</label>
          <input formControlName="category" placeholder="Material category">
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

      <section class="panel report-head">
        <div>
          <h2>{{ currentReport.label }}</h2>
          <p>{{ rows.length }} rows</p>
        </div>
        <p class="export-message" *ngIf="exportResult">{{ exportResult.message }} · {{ exportResult.status }}</p>
      </section>

      <section class="panel table-panel">
        <app-loading-state *ngIf="loading" label="Loading report" />
        <app-report-table *ngIf="!loading" [columns]="columns" [rows]="rows" />
      </section>

      <p class="field-error" *ngIf="errorMessage">{{ errorMessage }}</p>
    </section>
  `,
  styles: `
    .filters {
      display: grid;
      grid-template-columns: minmax(210px, 1.2fr) minmax(180px, 1fr) repeat(5, minmax(130px, 160px)) auto;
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

    .report-head,
    .table-panel {
      padding: 18px;
      overflow: hidden;
    }

    .report-head {
      display: flex;
      justify-content: space-between;
      gap: 16px;
      align-items: center;
    }

    h2,
    p {
      margin: 0;
    }

    h2 {
      font-size: 1rem;
    }

    p {
      color: var(--color-text-muted);
      font-weight: 800;
    }

    .export-message {
      color: var(--color-primary);
    }

    @media (max-width: 1220px) {
      .filters {
        grid-template-columns: repeat(3, minmax(0, 1fr));
      }
    }

    @media (max-width: 720px) {
      .filters,
      .report-head {
        grid-template-columns: 1fr;
      }

      .report-head {
        display: grid;
      }
    }
  `
})
export class ReportsPageComponent implements OnInit {
  private readonly fb = inject(FormBuilder);

  readonly reports: ReportOption[] = [
    { value: 'project-progress', label: 'Project progress', description: 'Progress by project, client and latest report.' },
    { value: 'project-costs', label: 'Project costs', description: 'Budget, actual cost, variance and over-budget status.' },
    { value: 'material-usage', label: 'Material usage', description: 'OUT and LOSS inventory cost by material and project.' },
    { value: 'purchases', label: 'Purchases', description: 'Purchase totals by supplier, status and project.' },
    { value: 'project-workers', label: 'Project workers', description: 'Assignments, daily rates and estimated labor cost.' },
    { value: 'pending-tasks', label: 'Pending tasks', description: 'Open, critical and overdue tasks.' },
    { value: 'daily-logs', label: 'Daily logs', description: 'Site daily logs, weather and crew count.' },
    { value: 'inventory-stock', label: 'Inventory stock', description: 'Current stock, thresholds and stock value.' }
  ];

  readonly columnMap: Record<ReportType, ReportColumn[]> = {
    'project-progress': [
      { key: 'projectCode', label: 'Code' },
      { key: 'projectName', label: 'Project' },
      { key: 'clientName', label: 'Client' },
      { key: 'status', label: 'Status' },
      { key: 'progressPercentage', label: 'Progress', type: 'number' },
      { key: 'reportCount', label: 'Reports', type: 'number' },
      { key: 'latestReportDate', label: 'Latest', type: 'date' }
    ],
    'project-costs': [
      { key: 'projectCode', label: 'Code' },
      { key: 'projectName', label: 'Project' },
      { key: 'estimatedBudget', label: 'Budget', type: 'money' },
      { key: 'actualCost', label: 'Actual', type: 'money' },
      { key: 'remainingBudget', label: 'Remaining', type: 'money' },
      { key: 'budgetUsagePercentage', label: 'Usage %', type: 'number' },
      { key: 'overBudget', label: 'Over', type: 'boolean' }
    ],
    'material-usage': [
      { key: 'sku', label: 'SKU' },
      { key: 'materialName', label: 'Material' },
      { key: 'projectName', label: 'Project' },
      { key: 'totalQuantity', label: 'Quantity', type: 'number' },
      { key: 'totalCost', label: 'Cost', type: 'money' }
    ],
    purchases: [
      { key: 'purchaseNumber', label: 'Number' },
      { key: 'purchaseDate', label: 'Date', type: 'date' },
      { key: 'status', label: 'Status' },
      { key: 'supplierName', label: 'Supplier' },
      { key: 'projectName', label: 'Project' },
      { key: 'total', label: 'Total', type: 'money' }
    ],
    'project-workers': [
      { key: 'projectCode', label: 'Project' },
      { key: 'workerName', label: 'Worker' },
      { key: 'roleOnProject', label: 'Role' },
      { key: 'startDate', label: 'Start', type: 'date' },
      { key: 'endDate', label: 'End', type: 'date' },
      { key: 'status', label: 'Status' },
      { key: 'agreedDailyRate', label: 'Daily rate', type: 'money' },
      { key: 'estimatedLaborCost', label: 'Labor cost', type: 'money' }
    ],
    'pending-tasks': [
      { key: 'projectCode', label: 'Project' },
      { key: 'title', label: 'Task' },
      { key: 'priority', label: 'Priority' },
      { key: 'status', label: 'Status' },
      { key: 'dueDate', label: 'Due', type: 'date' },
      { key: 'critical', label: 'Critical', type: 'boolean' },
      { key: 'overdue', label: 'Overdue', type: 'boolean' }
    ],
    'daily-logs': [
      { key: 'projectCode', label: 'Project' },
      { key: 'logDate', label: 'Date', type: 'date' },
      { key: 'weather', label: 'Weather' },
      { key: 'summary', label: 'Summary' },
      { key: 'workerCount', label: 'Workers', type: 'number' }
    ],
    'inventory-stock': [
      { key: 'sku', label: 'SKU' },
      { key: 'materialName', label: 'Material' },
      { key: 'category', label: 'Category' },
      { key: 'currentStock', label: 'Stock', type: 'number' },
      { key: 'minimumStock', label: 'Minimum', type: 'number' },
      { key: 'referenceCost', label: 'Reference', type: 'money' },
      { key: 'stockValue', label: 'Value', type: 'money' },
      { key: 'stockStatus', label: 'Status' }
    ]
  };

  routeProjectId = '';
  project: Project | null = null;
  projects: Project[] = [];
  rows: Record<string, unknown>[] = [];
  loading = false;
  exporting = false;
  errorMessage = '';
  exportResult: ReportExportResponse | null = null;

  readonly filtersForm = this.fb.nonNullable.group({
    reportType: ['project-progress' as ReportType],
    projectId: [''],
    status: [''],
    priority: [''],
    category: [''],
    dateFrom: [''],
    dateTo: ['']
  });

  constructor(
    private readonly route: ActivatedRoute,
    private readonly projectService: ProjectService,
    private readonly reportService: ReportService,
    private readonly authService: AuthService,
    private readonly apiErrorService: ApiErrorService
  ) {}

  ngOnInit(): void {
    this.routeProjectId = this.route.snapshot.paramMap.get('id') ?? '';
    const requestedReport = this.route.snapshot.queryParamMap.get('type') as ReportType | null;
    if (requestedReport && this.columnMap[requestedReport] && this.isReportAllowed(requestedReport)) {
      this.filtersForm.patchValue({ reportType: requestedReport });
    } else {
      this.filtersForm.patchValue({ reportType: this.defaultReport() });
    }
    if (this.routeProjectId) {
      this.filtersForm.patchValue({ projectId: this.routeProjectId });
      this.projectService.findById(this.routeProjectId).subscribe({
        next: (response) => (this.project = response.data),
        error: (error) => (this.errorMessage = this.apiErrorService.message(error))
      });
    } else {
      this.projectService.findAll({ size: 100, sort: 'name,asc' }).subscribe({
        next: (response) => (this.projects = response.data.content),
        error: (error) => (this.errorMessage = this.apiErrorService.message(error))
      });
    }
    this.loadReport();
  }

  get selectedReport(): ReportType {
    return this.filtersForm.controls.reportType.value;
  }

  get availableReports(): ReportOption[] {
    return this.reports.filter((item) => this.isReportAllowed(item.value));
  }

  get currentReport(): ReportOption {
    return this.availableReports.find((item) => item.value === this.selectedReport) ?? this.availableReports[0] ?? this.reports[0];
  }

  get columns(): ReportColumn[] {
    return this.columnMap[this.selectedReport];
  }

  get statusOptions(): string[] {
    switch (this.selectedReport) {
      case 'project-progress':
      case 'project-costs':
        return ['PLANNED', 'IN_PROGRESS', 'PAUSED', 'COMPLETED', 'CANCELLED'];
      case 'purchases':
        return ['DRAFT', 'ORDERED', 'RECEIVED', 'CANCELLED'];
      case 'project-workers':
        return ['ACTIVE', 'FINISHED', 'CANCELLED'];
      case 'pending-tasks':
        return ['TODO', 'IN_PROGRESS', 'BLOCKED', 'DONE', 'CANCELLED'];
      case 'inventory-stock':
        return ['ACTIVE', 'INACTIVE'];
      default:
        return [];
    }
  }

  get priorityOptions(): string[] {
    return this.selectedReport === 'pending-tasks' ? ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] : [];
  }

  get showsCategory(): boolean {
    return this.selectedReport === 'material-usage' || this.selectedReport === 'inventory-stock';
  }

  get canExport(): boolean {
    return this.authService.hasAnyRole(['ADMIN', 'MANAGER']);
  }

  onReportChange(): void {
    this.rows = [];
    this.exportResult = null;
    this.filtersForm.patchValue({ status: '', priority: '', category: '' });
    this.loadReport();
  }

  loadReport(): void {
    this.loading = true;
    this.errorMessage = '';
    const filters = this.effectiveFilters();
    const call = this.reportCall(this.selectedReport, filters);
    call.pipe(finalize(() => (this.loading = false))).subscribe({
      next: (response) => (this.rows = this.toRows(response.data)),
      error: (error) => (this.errorMessage = this.apiErrorService.message(error))
    });
  }

  exportReport(): void {
    this.exporting = true;
    this.errorMessage = '';
    this.reportService.export({ reportType: this.selectedReport, format: 'CSV', filters: this.effectiveFilters() })
      .pipe(finalize(() => (this.exporting = false)))
      .subscribe({
        next: (response) => (this.exportResult = response.data),
        error: (error) => (this.errorMessage = this.apiErrorService.message(error))
      });
  }

  private effectiveFilters(): ReportFilters {
    const value = this.filtersForm.getRawValue();
    return {
      projectId: this.routeProjectId || value.projectId,
      status: value.status,
      priority: value.priority,
      category: value.category,
      dateFrom: value.dateFrom,
      dateTo: value.dateTo
    };
  }

  private defaultReport(): ReportType {
    if (this.authService.hasAnyRole(['ADMIN', 'MANAGER'])) {
      return this.routeProjectId ? 'project-costs' : 'project-progress';
    }
    if (this.authService.hasAnyRole(['SUPERVISOR'])) {
      return 'project-progress';
    }
    if (this.authService.hasAnyRole(['WAREHOUSE_MANAGER'])) {
      return 'material-usage';
    }
    return 'project-progress';
  }

  private isReportAllowed(report: ReportType): boolean {
    if (this.authService.hasAnyRole(['ADMIN', 'MANAGER'])) {
      return true;
    }
    if (this.authService.hasAnyRole(['SUPERVISOR'])) {
      return ['project-progress', 'project-workers', 'pending-tasks', 'daily-logs'].includes(report);
    }
    if (this.authService.hasAnyRole(['WAREHOUSE_MANAGER'])) {
      return ['material-usage', 'purchases', 'inventory-stock'].includes(report);
    }
    return false;
  }

  private reportCall(report: ReportType, filters: ReportFilters): Observable<ApiResponse<object[]>> {
    switch (report) {
      case 'project-progress':
        return this.reportService.projectProgress(filters);
      case 'project-costs':
        return this.reportService.projectCosts(filters);
      case 'material-usage':
        return this.reportService.materialUsage(filters);
      case 'purchases':
        return this.reportService.purchases(filters);
      case 'project-workers':
        return this.reportService.projectWorkers(filters);
      case 'pending-tasks':
        return this.reportService.pendingTasks(filters);
      case 'daily-logs':
        return this.reportService.dailyLogs(filters);
      case 'inventory-stock':
        return this.reportService.inventoryStock(filters);
      default:
        return this.reportService.projectProgress(filters);
    }
  }

  private toRows<T extends object>(rows: T[]): Record<string, unknown>[] {
    return rows as Record<string, unknown>[];
  }
}
