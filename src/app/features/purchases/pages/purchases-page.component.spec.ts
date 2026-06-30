import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { AuthService } from '../../../core/auth/services/auth.service';
import { ApiErrorService } from '../../../core/error/api-error.service';
import { MaterialService } from '../../materials/services/material.service';
import { ProjectService } from '../../projects/services/project.service';
import { SupplierService } from '../../suppliers/services/supplier.service';
import { PurchaseService } from '../services/purchase.service';
import { PurchasesPageComponent } from './purchases-page.component';

describe('PurchasesPageComponent', () => {
  it('should calculate line totals, subtotal and purchase total', async () => {
    await TestBed.configureTestingModule({
      imports: [PurchasesPageComponent],
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: { hasAnyRole: () => true } },
        { provide: ApiErrorService, useValue: { message: () => 'error' } },
        { provide: PurchaseService, useValue: { findAll: () => of({ data: { content: [] } }) } },
        { provide: SupplierService, useValue: { findAll: () => of({ data: { content: [] } }) } },
        { provide: ProjectService, useValue: { findAll: () => of({ data: { content: [] } }) } },
        { provide: MaterialService, useValue: { findAll: () => of({ data: { content: [] } }) } }
      ]
    }).compileComponents();

    const fixture = TestBed.createComponent(PurchasesPageComponent);
    const component = fixture.componentInstance;
    component.items = [
      { materialId: 'mat-1', description: 'Cemento', quantity: 10, unitCost: 20 },
      { materialId: 'mat-2', description: 'Cable', quantity: 5, unitCost: 8 }
    ];
    component.purchaseForm.patchValue({ tax: 43.2 });

    expect(component.lineTotal(component.items[0])).toBe(200);
    expect(component.subtotal).toBe(240);
    expect(component.total).toBe(283.2);
  });
});
