import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiErrorService } from '../../../core/error/api-error.service';
import { LanguageService } from '../../../core/i18n/language.service';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { LoadingStateComponent } from '../../../shared/components/loading-state/loading-state.component';
import { MoneyCellComponent } from '../../../shared/components/money-cell/money-cell.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { StockBadgeComponent } from '../../../shared/components/stock-badge/stock-badge.component';
import { InventorySummary } from '../models/inventory.models';
import { InventoryService } from '../services/inventory.service';

@Component({
  selector: 'app-inventory-summary-page',
  standalone: true,
  imports: [CommonModule, RouterLink, PageHeaderComponent, LoadingStateComponent, EmptyStateComponent, MoneyCellComponent, StatusBadgeComponent, StockBadgeComponent],
  template: `
    <section class="page-content">
      <app-page-header title="Inventory" eyebrow="Warehouse" description="Stock value, alerts and recent material movement.">
        <a class="btn btn-primary" routerLink="/inventory/movements"><i class="pi pi-arrow-right-arrow-left"></i>Movements</a>
      </app-page-header>

      <app-loading-state *ngIf="loading" label="Loading inventory" />

      <ng-container *ngIf="!loading && summary">
        <section class="metrics">
          <article class="panel metric"><span>Total materials</span><strong>{{ summary.totalMaterials }}</strong></article>
          <article class="panel metric"><span>Active</span><strong>{{ summary.activeMaterials }}</strong></article>
          <article class="panel metric warning"><span>Low stock</span><strong>{{ summary.lowStockMaterials }}</strong></article>
          <article class="panel metric danger"><span>Out of stock</span><strong>{{ summary.outOfStockMaterials }}</strong></article>
          <article class="panel metric value"><span>Stock value</span><strong><app-money-cell [value]="summary.totalStockValue" /></strong></article>
        </section>

        <section class="grid">
          <article class="panel table-panel">
            <div class="section-head">
              <h2>Stock alerts</h2>
              <a routerLink="/materials">Materials</a>
            </div>
            <app-empty-state *ngIf="summary.stockAlerts.length === 0" title="No stock alerts" message="All active materials are above their threshold." />
            <div class="table-scroll" *ngIf="summary.stockAlerts.length > 0">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Material</th>
                    <th>Stock</th>
                    <th>Minimum</th>
                    <th>Shortage</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let alert of summary.stockAlerts">
                    <td><a [routerLink]="['/materials', alert.material.id]">{{ alert.material.sku }}<br><strong>{{ alert.material.name }}</strong></a></td>
                    <td><app-stock-badge [value]="alert.material.stockStatus" /><br><small>{{ alert.material.currentStock }} {{ language.unit(alert.material.unit) }}</small></td>
                    <td>{{ alert.minimumStock }} {{ language.unit(alert.material.unit) }}</td>
                    <td>{{ alert.shortage }} {{ language.unit(alert.material.unit) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </article>

          <article class="panel table-panel">
            <div class="section-head">
              <h2>Recent movements</h2>
              <a routerLink="/inventory/movements">View all</a>
            </div>
            <app-empty-state *ngIf="summary.recentMovements.length === 0" title="No movements" message="Inventory movements will appear here." />
            <div class="table-scroll" *ngIf="summary.recentMovements.length > 0">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Material</th>
                    <th>Type</th>
                    <th>Quantity</th>
                    <th>After</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let movement of summary.recentMovements">
                    <td>{{ movement.movementDate }}</td>
                    <td>{{ movement.material.sku }}<br><strong>{{ movement.material.name }}</strong></td>
                    <td><span class="status-badge" [ngClass]="'status-' + movement.type.toLowerCase()">{{ language.movement(movement.type) }}</span></td>
                    <td>{{ movement.quantity }} {{ language.unit(movement.material.unit) }}</td>
                    <td>{{ movement.stockAfter }} {{ language.unit(movement.material.unit) }}</td>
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
      grid-template-columns: repeat(5, minmax(0, 1fr));
      gap: 14px;
    }

    .metric {
      display: grid;
      gap: 8px;
      padding: 18px;
    }

    .metric span,
    small {
      color: var(--color-text-muted);
      font-weight: 800;
    }

    .metric strong {
      font-size: 1.8rem;
    }

    .warning strong {
      color: #854d0e;
    }

    .danger strong {
      color: var(--color-error);
    }

    .value {
      background: #eff6ff;
      border-color: rgba(29, 78, 216, 0.25);
    }

    .grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
    }

    .table-panel {
      padding: 18px;
      overflow: hidden;
    }

    .section-head {
      display: flex;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 12px;
    }

    h2 {
      margin: 0;
      font-size: 1rem;
    }

    .section-head a {
      color: var(--color-primary);
      font-weight: 800;
    }

    .table-scroll {
      overflow-x: auto;
    }

    @media (max-width: 1180px) {
      .metrics,
      .grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }

    @media (max-width: 720px) {
      .metrics,
      .grid {
        grid-template-columns: 1fr;
      }
    }
  `
})
export class InventorySummaryPageComponent implements OnInit {
  summary: InventorySummary | null = null;
  loading = true;
  errorMessage = '';

  constructor(
    private readonly inventoryService: InventoryService,
    private readonly apiErrorService: ApiErrorService,
    readonly language: LanguageService
  ) {}

  ngOnInit(): void {
    this.inventoryService.summary().subscribe({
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
}
