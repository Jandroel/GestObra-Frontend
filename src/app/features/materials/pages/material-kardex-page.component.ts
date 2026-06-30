import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiErrorService } from '../../../core/error/api-error.service';
import { LanguageService } from '../../../core/i18n/language.service';
import { LoadingStateComponent } from '../../../shared/components/loading-state/loading-state.component';
import { MoneyCellComponent } from '../../../shared/components/money-cell/money-cell.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { StockBadgeComponent } from '../../../shared/components/stock-badge/stock-badge.component';
import { MaterialKardex } from '../../inventory/models/inventory.models';
import { InventoryService } from '../../inventory/services/inventory.service';

@Component({
  selector: 'app-material-kardex-page',
  standalone: true,
  imports: [CommonModule, RouterLink, PageHeaderComponent, StatusBadgeComponent, StockBadgeComponent, LoadingStateComponent, MoneyCellComponent],
  template: `
    <section class="page-content">
      <app-loading-state *ngIf="loading" label="Loading kardex" />

      <ng-container *ngIf="!loading && kardex">
        <app-page-header [title]="kardex.material.name" eyebrow="Kardex" [description]="kardex.material.sku">
          <a class="btn btn-secondary" [routerLink]="['/materials', kardex.material.id]"><i class="pi pi-arrow-left"></i>Back</a>
        </app-page-header>

        <section class="stock-strip panel">
          <div><span>Current</span><strong>{{ kardex.currentStock }} {{ language.unit(kardex.material.unit) }}</strong></div>
          <div><span>Minimum</span><strong>{{ kardex.minimumStock }} {{ language.unit(kardex.material.unit) }}</strong></div>
          <div><span>Status</span><app-stock-badge [value]="kardex.stockStatus" /></div>
        </section>

        <section class="panel table-panel">
          <div class="table-scroll">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Type</th>
                  <th>Quantity</th>
                  <th>Unit cost</th>
                  <th>Total</th>
                  <th>Before</th>
                  <th>After</th>
                  <th>Reference</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let movement of kardex.movements">
                  <td>{{ movement.movementDate }}</td>
                  <td><span class="status-badge" [ngClass]="'status-' + movement.type.toLowerCase()">{{ language.movement(movement.type) }}</span></td>
                  <td>{{ movement.quantity }} {{ language.unit(kardex.material.unit) }}</td>
                  <td><app-money-cell [value]="movement.unitCost" /></td>
                  <td><app-money-cell [value]="movement.totalCost" /></td>
                  <td>{{ movement.stockBefore }}</td>
                  <td>{{ movement.stockAfter }}</td>
                  <td>{{ movement.project?.code || movement.purchase?.purchaseNumber || movement.reason || 'Warehouse' }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </ng-container>

      <p class="field-error" *ngIf="errorMessage">{{ errorMessage }}</p>
    </section>
  `,
  styles: `
    .stock-strip {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 14px;
      padding: 16px;
    }

    .stock-strip div {
      display: grid;
      gap: 6px;
    }

    .stock-strip span {
      color: var(--color-text-muted);
      font-weight: 800;
    }

    .stock-strip strong {
      font-size: 1.25rem;
    }

    .table-panel {
      padding: 6px;
      overflow: hidden;
    }

    .table-scroll {
      overflow-x: auto;
    }

    @media (max-width: 760px) {
      .stock-strip {
        grid-template-columns: 1fr;
      }
    }
  `
})
export class MaterialKardexPageComponent implements OnInit {
  kardex: MaterialKardex | null = null;
  loading = true;
  errorMessage = '';

  constructor(
    private readonly route: ActivatedRoute,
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
    this.inventoryService.kardex(id).subscribe({
      next: (response) => {
        this.kardex = response.data;
        this.loading = false;
      },
      error: (error) => {
        this.errorMessage = this.apiErrorService.message(error);
        this.loading = false;
      }
    });
  }
}
