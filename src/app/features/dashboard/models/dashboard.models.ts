import type { DailyLog } from '../../daily-logs/models/daily-log.models';
import type { InventoryMovement } from '../../inventory/models/inventory.models';
import type { PurchaseSummary } from '../../purchases/models/purchase.models';
import type { ProjectStatus } from '../../projects/models/project.models';
import type { ProjectCostSummary } from '../../costs/models/cost.models';
import type { TaskPriority, TaskStatus } from '../../tasks/models/task.models';

export interface DashboardKpis {
  totalProjects: number;
  activeProjects: number;
  completedProjects: number;
  pausedProjects: number;
  cancelledProjects: number;
  overdueProjects: number;
  averageProgress: number;
  estimatedBudgetTotal: number;
  actualCostTotal: number;
  budgetVarianceTotal: number;
  overBudgetProjects: number;
  lowStockMaterials: number;
  outOfStockMaterials: number;
  pendingTasks: number;
  overdueTasks: number;
  criticalPendingTasks: number;
  purchasesThisMonth: number;
  receivedPurchasesThisMonth: number;
  recentProgressCount: number;
}

export interface ProjectStatusSummary {
  status: ProjectStatus;
  count: number;
}

export interface DashboardCostSummary {
  estimatedBudgetTotal: number;
  actualCostTotal: number;
  remainingBudgetTotal: number;
  budgetVarianceTotal: number;
  averageBudgetUsagePercentage: number;
  overBudgetProjects: number;
}

export interface InventoryAlert {
  materialId: string;
  sku: string;
  name: string;
  currentStock: number;
  minimumStock: number;
  stockStatus: string;
}

export interface TaskAlert {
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

export interface RecentActivity {
  type: string;
  title: string;
  description?: string | null;
  relatedId: string;
  activityAt: string;
}

export interface ProgressReportSummary {
  id: string;
  project: {
    id: string;
    code: string;
    name: string;
    status: ProjectStatus;
  };
  reportDate: string;
  percentage: number;
  description: string;
  observations?: string | null;
  status: string;
  createdAt: string;
}

export interface DashboardSummary {
  kpis: DashboardKpis;
  projectStatusSummary: ProjectStatusSummary[];
  costSummary: DashboardCostSummary;
  inventoryAlerts: InventoryAlert[];
  taskAlerts: TaskAlert[];
  recentProgress: ProgressReportSummary[];
  recentInventoryMovements: InventoryMovement[];
  recentPurchases: PurchaseSummary[];
  recentDailyLogs: DailyLog[];
  overBudgetProjects: ProjectCostSummary[];
  overdueProjects: ProjectCostSummary[];
  recentActivity: RecentActivity[];
}
