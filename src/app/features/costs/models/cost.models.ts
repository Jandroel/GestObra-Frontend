import type { UserBrief } from '../../../shared/models/brief.models';
import type { InventoryMovement } from '../../inventory/models/inventory.models';
import type { ProjectBrief } from '../../purchases/models/purchase.models';
import type { PurchaseSummary } from '../../purchases/models/purchase.models';
import type { ProjectStatus } from '../../projects/models/project.models';

export type ExpenseCategory =
  | 'LABOR'
  | 'MATERIAL'
  | 'EQUIPMENT'
  | 'TRANSPORT'
  | 'SERVICE'
  | 'ADMINISTRATIVE'
  | 'PERMIT'
  | 'OTHER';

export interface ProjectExpense {
  id: string;
  project: ProjectBrief;
  category: ExpenseCategory;
  description: string;
  amount: number;
  expenseDate: string;
  createdBy?: UserBrief | null;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectExpenseRequest {
  category: ExpenseCategory;
  description: string;
  amount: number;
  expenseDate: string;
}

export type ProjectExpenseUpdateRequest = ProjectExpenseRequest;

export interface ProjectExpenseFilters {
  search?: string;
  projectId?: string;
  category?: ExpenseCategory | '';
  dateFrom?: string;
  dateTo?: string;
  createdBy?: string;
  page?: number;
  size?: number;
  sort?: string;
}

export interface ProjectCostSummary {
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
  budgetVariance: number;
  budgetUsagePercentage: number;
  isOverBudget: boolean;
  calculatedAt: string;
}

export interface ProjectCostFilters {
  search?: string;
  status?: ProjectStatus | '';
  clientId?: string;
  page?: number;
  size?: number;
  sort?: string;
}

export interface CostCategorySummary {
  category: string;
  amount: number;
  percentage: number;
}

export interface ProjectCostBreakdown {
  project: ProjectBrief;
  summary: ProjectCostSummary;
  categories: CostCategorySummary[];
  recentExpenses: ProjectExpense[];
  recentPurchases: PurchaseSummary[];
  recentInventoryMovements: InventoryMovement[];
}

export interface CostCategoryFilters {
  projectId?: string;
  dateFrom?: string;
  dateTo?: string;
}
