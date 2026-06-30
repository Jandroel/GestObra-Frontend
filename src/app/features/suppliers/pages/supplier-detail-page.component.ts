import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiErrorService } from '../../../core/error/api-error.service';
import { LoadingStateComponent } from '../../../shared/components/loading-state/loading-state.component';
import { MoneyCellComponent } from '../../../shared/components/money-cell/money-cell.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { Purchase } from '../../purchases/models/purchase.models';
import { Supplier } from '../models/supplier.models';
import { SupplierService } from '../services/supplier.service';

@Component({
  selector: 'app-supplier-detail-page',
  standalone: true,
  imports: [CommonModule, RouterLink, PageHeaderComponent, StatusBadgeComponent, LoadingStateComponent, MoneyCellComponent],
  template: `
    <section class="page-content">
      <app-loading-state *ngIf="loading" label="Loading supplier" />

      <ng-container *ngIf="!loading && supplier">
        <app-page-header [title]="supplier.name" eyebrow="Supplier detail" [description]="supplier.documentNumber || 'No document'">
          <a class="btn btn-secondary" routerLink="/suppliers"><i class="pi pi-arrow-left"></i>Back</a>
          <a class="btn btn-primary" routerLink="/purchases"><i class="pi pi-shopping-cart"></i>Purchases</a>
        </app-page-header>

        <section class="summary-grid">
          <article class="panel info-panel">
            <h2>Overview</h2>
            <dl>
              <dt>Status</dt><dd><app-status-badge [value]="supplier.status" /></dd>
              <dt>Contact</dt><dd>{{ supplier.contactName || 'Not set' }}</dd>
              <dt>Email</dt><dd>{{ supplier.email || 'Not set' }}</dd>
              <dt>Phone</dt><dd>{{ supplier.phone || 'Not set' }}</dd>
              <dt>Address</dt><dd>{{ supplier.address || 'Not set' }}</dd>
            </dl>
          </article>

          <article class="panel metric-panel">
            <span>Purchases</span>
            <strong>{{ supplier.purchaseCount }}</strong>
          </article>

          <article class="panel metric-panel">
            <span>Last purchase</span>
            <strong>{{ supplier.lastPurchaseDate || '-' }}</strong>
          </article>
        </section>

        <section class="panel table-panel">
          <div class="section-head">
            <h2>Purchase history</h2>
            <a routerLink="/purchases">View purchases</a>
          </div>
          <div class="table-scroll" *ngIf="purchases.length > 0">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Number</th>
                  <th>Date</th>
                  <th>Project</th>
                  <th>Status</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let purchase of purchases">
                  <td><a [routerLink]="['/purchases', purchase.id]">{{ purchase.purchaseNumber }}</a></td>
                  <td>{{ purchase.purchaseDate }}</td>
                  <td>{{ purchase.project?.code || 'Warehouse' }}</td>
                  <td><app-status-badge [value]="purchase.status" /></td>
                  <td><app-money-cell [value]="purchase.total" /></td>
                </tr>
              </tbody>
            </table>
          </div>
          <p *ngIf="purchases.length === 0">No purchases registered.</p>
        </section>
      </ng-container>

      <p class="field-error" *ngIf="errorMessage">{{ errorMessage }}</p>
    </section>
  `,
  styles: `
    .summary-grid {
      display: grid;
      grid-template-columns: 2fr repeat(2, minmax(180px, 1fr));
      gap: 16px;
    }

    .info-panel,
    .metric-panel,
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
      grid-template-columns: 120px 1fr;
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

    .metric-panel span {
      color: var(--color-text-muted);
      font-weight: 800;
    }

    .metric-panel strong {
      font-size: 1.6rem;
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

    @media (max-width: 920px) {
      .summary-grid {
        grid-template-columns: 1fr;
      }
    }
  `
})
export class SupplierDetailPageComponent implements OnInit {
  supplier: Supplier | null = null;
  purchases: Purchase[] = [];
  loading = true;
  errorMessage = '';

  constructor(
    private readonly route: ActivatedRoute,
    private readonly supplierService: SupplierService,
    private readonly apiErrorService: ApiErrorService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.errorMessage = 'Supplier id is missing.';
      this.loading = false;
      return;
    }
    this.supplierService.findById(id).subscribe({
      next: (response) => {
        this.supplier = response.data;
        this.loading = false;
      },
      error: (error) => {
        this.errorMessage = this.apiErrorService.message(error);
        this.loading = false;
      }
    });
    this.supplierService.findPurchases(id, 0, 10).subscribe({
      next: (response) => (this.purchases = response.data.content),
      error: (error) => (this.errorMessage = this.apiErrorService.message(error))
    });
  }
}
