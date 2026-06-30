import { Routes } from '@angular/router';
import { authGuard } from './core/auth/guards/auth.guard';
import { roleGuard } from './core/auth/guards/role.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/login.component').then((m) => m.LoginComponent)
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./layout/shell/shell.component').then((m) => m.ShellComponent),
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'dashboard'
      },
      {
        path: 'dashboard',
        loadComponent: () => import('./features/dashboard/dashboard.component').then((m) => m.DashboardComponent)
      },
      {
        path: 'users',
        canActivate: [roleGuard],
        data: { roles: ['ADMIN', 'MANAGER'] },
        loadComponent: () => import('./features/users/users-page.component').then((m) => m.UsersPageComponent)
      },
      {
        path: 'roles',
        canActivate: [roleGuard],
        data: { roles: ['ADMIN', 'MANAGER'] },
        loadComponent: () => import('./features/roles/roles-page.component').then((m) => m.RolesPageComponent)
      },
      {
        path: 'clients',
        canActivate: [roleGuard],
        data: { roles: ['ADMIN', 'MANAGER', 'SUPERVISOR'] },
        loadComponent: () => import('./features/clients/pages/clients-page.component').then((m) => m.ClientsPageComponent)
      },
      {
        path: 'clients/:id',
        canActivate: [roleGuard],
        data: { roles: ['ADMIN', 'MANAGER', 'SUPERVISOR'] },
        loadComponent: () => import('./features/clients/pages/client-detail-page.component').then((m) => m.ClientDetailPageComponent)
      },
      {
        path: 'projects',
        canActivate: [roleGuard],
        data: { roles: ['ADMIN', 'MANAGER', 'SUPERVISOR', 'WAREHOUSE_MANAGER', 'CLIENT'] },
        loadComponent: () => import('./features/projects/pages/projects-page.component').then((m) => m.ProjectsPageComponent)
      },
      {
        path: 'costs',
        canActivate: [roleGuard],
        data: { roles: ['ADMIN', 'MANAGER'] },
        loadComponent: () => import('./features/costs/pages/costs-page.component').then((m) => m.CostsPageComponent)
      },
      {
        path: 'reports',
        canActivate: [roleGuard],
        data: { roles: ['ADMIN', 'MANAGER', 'SUPERVISOR', 'WAREHOUSE_MANAGER'] },
        loadComponent: () => import('./features/reports/pages/reports-page.component').then((m) => m.ReportsPageComponent)
      },
      {
        path: 'progress',
        canActivate: [roleGuard],
        data: { roles: ['ADMIN', 'MANAGER', 'SUPERVISOR'] },
        loadComponent: () => import('./features/progress/pages/progress-page.component').then((m) => m.ProgressPageComponent)
      },
      {
        path: 'projects/:id/progress',
        canActivate: [roleGuard],
        data: { roles: ['ADMIN', 'MANAGER', 'SUPERVISOR'] },
        loadComponent: () => import('./features/progress/pages/project-progress-page.component').then((m) => m.ProjectProgressPageComponent)
      },
      {
        path: 'projects/:id/workers',
        canActivate: [roleGuard],
        data: { roles: ['ADMIN', 'MANAGER', 'SUPERVISOR'] },
        loadComponent: () => import('./features/project-workers/pages/project-workers-page.component').then((m) => m.ProjectWorkersPageComponent)
      },
      {
        path: 'tasks',
        canActivate: [roleGuard],
        data: { roles: ['ADMIN', 'MANAGER', 'SUPERVISOR', 'WAREHOUSE_MANAGER'] },
        loadComponent: () => import('./features/tasks/pages/tasks-page.component').then((m) => m.TasksPageComponent)
      },
      {
        path: 'projects/:id/tasks',
        canActivate: [roleGuard],
        data: { roles: ['ADMIN', 'MANAGER', 'SUPERVISOR', 'WAREHOUSE_MANAGER'] },
        loadComponent: () => import('./features/tasks/pages/tasks-page.component').then((m) => m.TasksPageComponent)
      },
      {
        path: 'daily-logs',
        canActivate: [roleGuard],
        data: { roles: ['ADMIN', 'MANAGER', 'SUPERVISOR', 'WAREHOUSE_MANAGER'] },
        loadComponent: () => import('./features/daily-logs/pages/daily-logs-page.component').then((m) => m.DailyLogsPageComponent)
      },
      {
        path: 'projects/:id/daily-logs',
        canActivate: [roleGuard],
        data: { roles: ['ADMIN', 'MANAGER', 'SUPERVISOR', 'WAREHOUSE_MANAGER'] },
        loadComponent: () => import('./features/daily-logs/pages/daily-logs-page.component').then((m) => m.DailyLogsPageComponent)
      },
      {
        path: 'projects/:id/costs',
        canActivate: [roleGuard],
        data: { roles: ['ADMIN', 'MANAGER'] },
        loadComponent: () => import('./features/costs/pages/project-cost-detail-page.component').then((m) => m.ProjectCostDetailPageComponent)
      },
      {
        path: 'projects/:id/reports',
        canActivate: [roleGuard],
        data: { roles: ['ADMIN', 'MANAGER', 'SUPERVISOR', 'WAREHOUSE_MANAGER'] },
        loadComponent: () => import('./features/reports/pages/reports-page.component').then((m) => m.ReportsPageComponent)
      },
      {
        path: 'projects/:id',
        canActivate: [roleGuard],
        data: { roles: ['ADMIN', 'MANAGER', 'SUPERVISOR', 'WAREHOUSE_MANAGER', 'CLIENT'] },
        loadComponent: () => import('./features/projects/pages/project-detail-page.component').then((m) => m.ProjectDetailPageComponent)
      },
      {
        path: 'workers',
        canActivate: [roleGuard],
        data: { roles: ['ADMIN', 'MANAGER', 'SUPERVISOR'] },
        loadComponent: () => import('./features/workers/pages/workers-page.component').then((m) => m.WorkersPageComponent)
      },
      {
        path: 'workers/:id',
        canActivate: [roleGuard],
        data: { roles: ['ADMIN', 'MANAGER', 'SUPERVISOR'] },
        loadComponent: () => import('./features/workers/pages/worker-detail-page.component').then((m) => m.WorkerDetailPageComponent)
      },
      {
        path: 'materials',
        canActivate: [roleGuard],
        data: { roles: ['ADMIN', 'MANAGER', 'SUPERVISOR', 'WAREHOUSE_MANAGER'] },
        loadComponent: () => import('./features/materials/pages/materials-page.component').then((m) => m.MaterialsPageComponent)
      },
      {
        path: 'materials/:id/kardex',
        canActivate: [roleGuard],
        data: { roles: ['ADMIN', 'MANAGER', 'SUPERVISOR', 'WAREHOUSE_MANAGER'] },
        loadComponent: () => import('./features/materials/pages/material-kardex-page.component').then((m) => m.MaterialKardexPageComponent)
      },
      {
        path: 'materials/:id',
        canActivate: [roleGuard],
        data: { roles: ['ADMIN', 'MANAGER', 'SUPERVISOR', 'WAREHOUSE_MANAGER'] },
        loadComponent: () => import('./features/materials/pages/material-detail-page.component').then((m) => m.MaterialDetailPageComponent)
      },
      {
        path: 'inventory',
        pathMatch: 'full',
        redirectTo: 'inventory/summary'
      },
      {
        path: 'inventory/summary',
        canActivate: [roleGuard],
        data: { roles: ['ADMIN', 'MANAGER', 'SUPERVISOR', 'WAREHOUSE_MANAGER'] },
        loadComponent: () => import('./features/inventory/pages/inventory-summary-page.component').then((m) => m.InventorySummaryPageComponent)
      },
      {
        path: 'inventory/movements',
        canActivate: [roleGuard],
        data: { roles: ['ADMIN', 'MANAGER', 'SUPERVISOR', 'WAREHOUSE_MANAGER'] },
        loadComponent: () => import('./features/inventory/pages/inventory-movements-page.component').then((m) => m.InventoryMovementsPageComponent)
      },
      {
        path: 'suppliers',
        canActivate: [roleGuard],
        data: { roles: ['ADMIN', 'MANAGER', 'WAREHOUSE_MANAGER'] },
        loadComponent: () => import('./features/suppliers/pages/suppliers-page.component').then((m) => m.SuppliersPageComponent)
      },
      {
        path: 'suppliers/:id',
        canActivate: [roleGuard],
        data: { roles: ['ADMIN', 'MANAGER', 'WAREHOUSE_MANAGER'] },
        loadComponent: () => import('./features/suppliers/pages/supplier-detail-page.component').then((m) => m.SupplierDetailPageComponent)
      },
      {
        path: 'purchases',
        canActivate: [roleGuard],
        data: { roles: ['ADMIN', 'MANAGER', 'WAREHOUSE_MANAGER'] },
        loadComponent: () => import('./features/purchases/pages/purchases-page.component').then((m) => m.PurchasesPageComponent)
      },
      {
        path: 'purchases/:id',
        canActivate: [roleGuard],
        data: { roles: ['ADMIN', 'MANAGER', 'WAREHOUSE_MANAGER'] },
        loadComponent: () => import('./features/purchases/pages/purchase-detail-page.component').then((m) => m.PurchaseDetailPageComponent)
      },
      {
        path: 'access-denied',
        loadComponent: () => import('./features/system/access-denied.component').then((m) => m.AccessDeniedComponent)
      },
      {
        path: 'forbidden',
        loadComponent: () => import('./features/system/access-denied.component').then((m) => m.AccessDeniedComponent)
      },
      {
        path: 'not-found',
        loadComponent: () => import('./features/system/not-found.component').then((m) => m.NotFoundComponent)
      },
      {
        path: '**',
        loadComponent: () => import('./features/system/not-found.component').then((m) => m.NotFoundComponent)
      }
    ]
  }
];
