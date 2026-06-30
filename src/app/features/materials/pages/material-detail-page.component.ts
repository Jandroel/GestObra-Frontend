import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiErrorService } from '../../../core/error/api-error.service';
import { LanguageService } from '../../../core/i18n/language.service';
import { InventoryMovement } from '../../inventory/models/inventory.models';
import { InventoryService } from '../../inventory/services/inventory.service';
import { LoadingStateComponent } from '../../../shared/components/loading-state/loading-state.component';
import { MoneyCellComponent } from '../../../shared/components/money-cell/money-cell.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { StockBadgeComponent } from '../../../shared/components/stock-badge/stock-badge.component';
import { Material } from '../models/material.models';
import { MaterialService } from '../services/material.service';

@Component({
  selector: 'app-material-detail-page',
  standalone: true,
  imports: [CommonModule, RouterLink, PageHeaderComponent, StatusBadgeComponent, StockBadgeComponent, LoadingStateComponent, MoneyCellComponent],
  template: `
    <section class="page-content">
      <app-loading-state *ngIf="loading" label="Loading material" />

      <ng-container *ngIf="!loading && material">
        <app-page-header [title]="material.name" eyebrow="Material detail" [description]="material.sku">
          <a class="btn btn-secondary" routerLink="/materials"><i class="pi pi-arrow-left"></i>Back</a>
          <a class="btn btn-primary" [routerLink]="['/materials', material.id, 'kardex']"><i class="pi pi-history"></i>Kardex</a>
        </app-page-header>

        <section class="summary-grid">
          <article class="panel info-panel">
            <h2>Overview</h2>
            <dl>
              <dt>Category</dt><dd>{{ material.category || 'Not set' }}</dd>
              <dt>Unit</dt><dd>{{ language.unit(material.unit) }}</dd>
              <dt>Status</dt><dd><app-status-badge [value]="material.status" /></dd>
              <dt>Stock</dt><dd><app-stock-badge [value]="material.stockStatus" /></dd>
              <dt>Last movement</dt><dd>{{ material.lastMovementDate || 'No movements' }}</dd>
            </dl>
          </article>

          <article class="panel metric-panel">
            <span>Current stock</span>
            <strong>{{ material.currentStock }}</strong>
            <small>{{ language.unit(material.unit) }}</small>
          </article>

          <article class="panel metric-panel">
            <span>Minimum stock</span>
            <strong>{{ material.minimumStock }}</strong>
            <small>{{ language.unit(material.unit) }}</small>
          </article>

          <article class="panel metric-panel">
            <span>Reference cost</span>
            <strong><app-money-cell [value]="material.referenceCost" /></strong>
          </article>
        </section>

        <section class="panel description" *ngIf="material.description">
          <h2>Description</h2>
          <p>{{ material.description }}</p>
        </section>

        <section class="panel table-panel">
          <div class="section-head">
            <h2>Recent movements</h2>
            <a [routerLink]="['/materials', material.id, 'kardex']">View all</a>
          </div>
          <div class="table-scroll" *ngIf="recentMovements.length > 0">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Type</th>
                  <th>Quantity</th>
                  <th>Stock after</th>
                  <th>Project</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let movement of recentMovements">
                  <td>{{ movement.movementDate }}</td>
                  <td><span class="status-badge" [ngClass]="'status-' + movement.type.toLowerCase()">{{ language.movement(movement.type) }}</span></td>
                  <td>{{ movement.quantity }} {{ language.unit(material.unit) }}</td>
                  <td>{{ movement.stockAfter }} {{ language.unit(material.unit) }}</td>
                  <td>{{ movement.project?.code || 'Warehouse' }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p *ngIf="recentMovements.length === 0">No movements registered.</p>
        </section>
      </ng-container>

      <p class="field-error" *ngIf="errorMessage">{{ errorMessage }}</p>
    </section>
  `,
  styles: `
    .summary-grid {
      display: grid;
      grid-template-columns: 2fr repeat(3, minmax(160px, 1fr));
      gap: 16px;
    }

    .info-panel,
    .metric-panel,
    .description,
    .table-panel {
      padding: 18px;
    }

    h2,
    p {
      margin: 0;
    }

    h2 {
      font-size: 1rem;
    }

    dl {
      display: grid;
      grid-template-columns: 130px 1fr;
      gap: 10px;
      margin: 14px 0 0;
    }

    dt {
      color: var(--color-text-muted);
      font-weight: 800;
    }

    dd {
      margin: 0;
    }

    .metric-panel {
      display: grid;
      align-content: center;
      gap: 8px;
    }

    .metric-panel span,
    small {
      color: var(--color-text-muted);
      font-weight: 800;
    }

    .metric-panel strong {
      font-size: 1.8rem;
    }

    .section-head {
      display: flex;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 12px;
    }

    .section-head a {
      color: var(--color-primary);
      font-weight: 800;
    }

    .table-panel {
      overflow: hidden;
    }

    .table-scroll {
      overflow-x: auto;
    }

    @media (max-width: 1100px) {
      .summary-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }

    @media (max-width: 720px) {
      .summary-grid {
        grid-template-columns: 1fr;
      }
    }
  `
})
export class MaterialDetailPageComponent implements OnInit {
  material: Material | null = null;
  recentMovements: InventoryMovement[] = [];
  loading = true;
  errorMessage = '';

  constructor(
    private readonly route: ActivatedRoute,
    private readonly materialService: MaterialService,
    private readonly inventoryService: InventoryService,
    private readonly apiErrorService: ApiErrorService,
    readonly language: LanguageService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.errorMessage = 'Material id is missing.';
      this.loading = false;
      return;
    }
    this.materialService.findById(id).subscribe({
      next: (response) => {
        this.material = response.data;
        this.loading = false;
      },
      error: (error) => {
        this.errorMessage = this.apiErrorService.message(error);
        this.loading = false;
      }
    });
    this.inventoryService.kardex(id).subscribe({
      next: (response) => (this.recentMovements = response.data.movements.slice(0, 5)),
      error: (error) => (this.errorMessage = this.apiErrorService.message(error))
    });
  }
}
