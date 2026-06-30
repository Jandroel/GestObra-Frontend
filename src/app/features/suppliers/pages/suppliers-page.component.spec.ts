import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { AuthService } from '../../../core/auth/services/auth.service';
import { ApiErrorService } from '../../../core/error/api-error.service';
import { SupplierService } from '../services/supplier.service';
import { SuppliersPageComponent } from './suppliers-page.component';

describe('SuppliersPageComponent', () => {
  it('should validate required supplier name and email format', async () => {
    await TestBed.configureTestingModule({
      imports: [SuppliersPageComponent],
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: { hasAnyRole: () => true } },
        { provide: ApiErrorService, useValue: { message: () => 'error' } },
        { provide: SupplierService, useValue: { findAll: () => of({ data: { content: [] } }) } }
      ]
    }).compileComponents();

    const fixture = TestBed.createComponent(SuppliersPageComponent);
    const component = fixture.componentInstance;
    component.supplierForm.patchValue({ name: '', email: 'invalid-email' });

    expect(component.supplierForm.invalid).toBeTrue();
    expect(component.supplierForm.controls.name.hasError('required')).toBeTrue();
    expect(component.supplierForm.controls.email.hasError('email')).toBeTrue();
  });
});
