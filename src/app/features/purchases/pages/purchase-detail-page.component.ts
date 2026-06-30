import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/services/auth.service';
import { ApiErrorService } from '../../../core/error/api-error.service';
import { LoadingStateComponent } from '../../../shared/components/loading-state/loading-state.component';
import { MoneyCellComponent } from '../../../shared/components/money-cell/money-cell.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { ConfirmDialogService } from '../../../shared/services/confirm-dialog.service';
import { ToastService } from '../../../shared/services/toast.service';
import { Purchase } from '../models/purchase.models';
import { PurchaseService } from '../services/purchase.service';

@Component({
  selector: 'app-purchase-detail-page',
  standalone: true,
  imports: [CommonModule, RouterLink, PageHeaderComponent, StatusBadgeComponent, LoadingStateComponent, MoneyCellComponent],
  template: `
    <section class="page-content">
      <app-loading-state *ngIf="loading" label="Loading purchase" />

      <ng-container *ngIf="!loading && purchase">
        <app-page-header [title]="purchase.purchaseNumber" eyebrow="Purchase detail" [description]="purchase.supplier.name">
          <a class="btn btn-secondary" routerLink="/purchases"><i class="pi pi-arrow-left"></i>Back</a>
          <button class="btn btn-primary" type="button" *ngIf="canReceive" (click)="receivePurchase()"><i class="pi pi-check-circle"></i>Receive</button>
        </app-page-header>

        <section class="summary-grid">
          <article class="panel info-panel">
            <h2>Overview</h2>
            <dl>
              <dt>Supplier</dt><dd><a [routerLink]="['/suppliers', purchase.supplier.id]">{{ purchase.supplier.name }}</a></dd>
              <dt>Project</dt><dd>{{ purchase.project?.code || 'Warehouse' }}</dd>
              <dt>Date</dt><dd>{{ purchase.purchaseDate }}</dd>
              <dt>Status</dt><dd><app-status-badge [value]="purchase.status" /></dd>
              <dt>Received</dt><dd>{{ purchase.receivedAt || 'Pending' }}</dd>
            </dl>
          </article>

          <article class="panel metric-panel">
            <span>Subtotal</span>
            <strong><app-money-cell [value]="purchase.subtotal" /></strong>
          </article>

          <article class="panel metric-panel">
            <span>Tax</span>
            <strong><app-money-cell [value]="purchase.tax" /></strong>
          </article>

          <article class="panel metric-panel total">
            <span>Total</span>
            <strong><app-money-cell [value]="purchase.total" /></strong>
          </article>
        </section>

        <section class="panel description" *ngIf="purchase.notes">
          <h2>Notes</h2>
          <p>{{ purchase.notes }}</p>
        </section>

        <section class="panel table-panel">
          <h2>Items</h2>
          <div class="table-scroll">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Material</th>
                  <th>Description</th>
                  <th>Quantity</th>
                  <th>Unit cost</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let item of purchase.items">
                  <td><a [routerLink]="['/materials', item.material.id]">{{ item.material.sku }}<br><strong>{{ item.material.name }}</strong></a></td>
                  <td>{{ item.description || item.material.name }}</td>
                  <td>{{ item.quantity }} {{ item.material.unit }}</td>
                  <td><app-money-cell [value]="item.unitCost" /></td>
                  <td><app-money-cell [value]="item.total" /></td>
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
    .summary-grid {
      display: grid;
      grid-template-columns: 2fr repeat(3, minmax(150px, 1fr));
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
      margin-bottom: 12px;
      font-size: 1rem;
    }

    dl {
      display: grid;
      grid-template-columns: 110px 1fr;
      gap: 10px;
      margin: 0;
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
      font-size: 1.55rem;
    }

    .total {
      background: #eff6ff;
      border-color: rgba(29, 78, 216, 0.25);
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
export class PurchaseDetailPageComponent implements OnInit {
  purchase: Purchase | null = null;
  loading = true;
  errorMessage = '';

  constructor(
    private readonly route: ActivatedRoute,
    private readonly purchaseService: PurchaseService,
    private readonly authService: AuthService,
    private readonly apiErrorService: ApiErrorService,
    private readonly confirmDialog: ConfirmDialogService,
    private readonly toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.loadPurchase();
  }

  get canReceive(): boolean {
    return Boolean(this.purchase?.status === 'ORDERED' && this.authService.hasAnyRole(['ADMIN', 'MANAGER', 'WAREHOUSE_MANAGER']));
  }

  async receivePurchase(): Promise<void> {
    if (!this.purchase) {
      return;
    }
    const purchase = this.purchase;
    const confirmed = await this.confirmDialog.confirm({
      title: 'Receive purchase',
      message: `Purchase ${purchase.purchaseNumber} will be marked as received and its materials will enter stock.`,
      confirmText: 'Receive',
      tone: 'warning'
    });
    if (!confirmed) {
      return;
    }
    this.purchaseService.receive(purchase.id, { notes: purchase.notes ?? null }).subscribe({
      next: () => {
        this.toastService.success('Purchase received', purchase.purchaseNumber);
        this.loadPurchase();
      },
      error: (error) => (this.errorMessage = this.apiErrorService.message(error))
    });
  }

  private loadPurchase(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.errorMessage = 'Purchase id is missing.';
      this.loading = false;
      return;
    }
    this.loading = true;
    this.purchaseService.findById(id).subscribe({
      next: (response) => {
        this.purchase = response.data;
        this.loading = false;
      },
      error: (error) => {
        this.errorMessage = this.apiErrorService.message(error);
        this.loading = false;
      }
    });
  }
}
