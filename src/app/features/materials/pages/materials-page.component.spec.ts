import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { AuthService } from '../../../core/auth/services/auth.service';
import { ApiErrorService } from '../../../core/error/api-error.service';
import { MaterialService } from '../services/material.service';
import { MaterialsPageComponent } from './materials-page.component';

describe('MaterialsPageComponent', () => {
  it('should validate required material fields and numeric ranges', async () => {
    await TestBed.configureTestingModule({
      imports: [MaterialsPageComponent],
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: { hasAnyRole: () => true } },
        { provide: ApiErrorService, useValue: { message: () => 'error' } },
        {
          provide: MaterialService,
          useValue: {
            findAll: () => of({ data: { content: [] } }),
            lowStock: () => of({ data: [] })
          }
        }
      ]
    }).compileComponents();

    const fixture = TestBed.createComponent(MaterialsPageComponent);
    const component = fixture.componentInstance;
    component.materialForm.patchValue({ sku: '', name: '', minimumStock: -1, referenceCost: -1 });

    expect(component.materialForm.invalid).toBeTrue();
    expect(component.materialForm.controls.sku.hasError('required')).toBeTrue();
    expect(component.materialForm.controls.name.hasError('required')).toBeTrue();
    expect(component.materialForm.controls.minimumStock.hasError('min')).toBeTrue();
    expect(component.materialForm.controls.referenceCost.hasError('min')).toBeTrue();
  });
});
