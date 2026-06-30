import type { AssignmentStatus } from '../../project-workers/models/project-worker.models';
import type { ProjectStatus } from '../../projects/models/project.models';
import type { PurchaseStatus } from '../../purchases/models/purchase.models';
import type { TaskPriority, TaskStatus } from '../../tasks/models/task.models';
import type { WeatherType } from '../../daily-logs/models/daily-log.models';

export type ReportType =
  | 'project-progress'
  | 'project-costs'
  | 'material-usage'
  | 'purchases'
  | 'project-workers'
  | 'pending-tasks'
  | 'daily-logs'
  | 'inventory-stock';

export type ReportExportStatus = 'PREPARED' | 'GENERATED' | 'FAILED';

export interface ReportFilters {
  projectId?: string;
  clientId?: string;
  supplierId?: string;
  materialId?: string;
  workerId?: string;
  status?: string;
  priority?: string;
  category?: string;
  dateFrom?: string;
  dateTo?: string;
  format?: string;
}

export interface ReportExportRequest {
  reportType: ReportType | string;
  format: string;
  filters: ReportFilters;
}

export interface ReportExportResponse {
  reportType: string;
  format: string;
  status: ReportExportStatus;
  message: string;
  fileUrl?: string | null;
  generatedAt: string;
}

export interface ProjectProgressReport {
  projectId: string;
  projectCode: string;
  projectName: string;
  clientName: string;
  status: ProjectStatus;
  progressPercentage: number;
  reportCount: number;
  latestReportDate?: string | null;
}

export interface ProjectCostsReport {
  projectId: string;
  projectCode: string;
  projectName: string;
  estimatedBudget: number;
  purchaseCost: number;
  inventoryCost: number;
  laborCost: number;
  additionalExpenses: number;
  actualCost: number;
  remainingBudget: number;
  budgetUsagePercentage: number;
  overBudget: boolean;
}

export interface MaterialUsageReport {
  materialId: string;
  sku: string;
  materialName: string;
  projectId?: string | null;
  projectName: string;
  totalQuantity: number;
  totalCost: number;
}

export interface PurchasesReport {
  purchaseId: string;
  purchaseNumber: string;
  purchaseDate: string;
  status: PurchaseStatus;
  supplierName: string;
  projectId?: string | null;
  projectName: string;
  total: number;
}

export interface ProjectWorkersReport {
  assignmentId: string;
  projectId: string;
  projectCode: string;
  projectName: string;
  workerId: string;
  workerName: string;
  roleOnProject: string;
  startDate: string;
  endDate?: string | null;
  status: AssignmentStatus;
  agreedDailyRate: number;
  estimatedLaborCost: number;
}

export interface PendingTasksReport {
  taskId: string;
  projectId: string;
  projectCode: string;
  projectName: string;
  title: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate?: string | null;
  critical: boolean;
  overdue: boolean;
}

export interface DailyLogsReport {
  logId: string;
  projectId: string;
  projectCode: string;
  projectName: string;
  logDate: string;
  weather: WeatherType;
  summary?: string | null;
  workerCount: number;
}

export interface InventoryStockReport {
  materialId: string;
  sku: string;
  materialName: string;
  category?: string | null;
  currentStock: number;
  minimumStock: number;
  referenceCost: number;
  stockValue: number;
  stockStatus: string;
}
