import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { AuthService } from '../../../core/auth/services/auth.service';
import { ApiErrorService } from '../../../core/error/api-error.service';
import { WorkerService } from '../services/worker.service';
import { WorkersPageComponent } from './workers-page.component';

describe('WorkersPageComponent', () => {
  it('should validate required worker fields and rate range', async () => {
    await TestBed.configureTestingModule({
      imports: [WorkersPageComponent],
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: { hasAnyRole: () => true } },
        { provide: ApiErrorService, useValue: { message: () => 'error' } },
        { provide: WorkerService, useValue: { findAll: () => of({ data: { content: [] } }) } }
      ]
    }).compileComponents();

    const fixture = TestBed.createComponent(WorkersPageComponent);
    const component = fixture.componentInstance;
    component.workerForm.patchValue({ firstName: '', lastName: '', documentNumber: '', dailyRate: -1 });

    expect(component.workerForm.invalid).toBeTrue();
    expect(component.workerForm.controls.firstName.hasError('required')).toBeTrue();
    expect(component.workerForm.controls.lastName.hasError('required')).toBeTrue();
    expect(component.workerForm.controls.documentNumber.hasError('required')).toBeTrue();
    expect(component.workerForm.controls.dailyRate.hasError('min')).toBeTrue();
  });
});
