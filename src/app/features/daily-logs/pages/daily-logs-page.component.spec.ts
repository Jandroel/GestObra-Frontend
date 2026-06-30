import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { AuthService } from '../../../core/auth/services/auth.service';
import { ApiErrorService } from '../../../core/error/api-error.service';
import { ProjectService } from '../../projects/services/project.service';
import { DailyLogService } from '../services/daily-log.service';
import { DailyLogsPageComponent } from './daily-logs-page.component';

describe('DailyLogsPageComponent', () => {
  it('should validate required date, worker count and content rule', async () => {
    await TestBed.configureTestingModule({
      imports: [DailyLogsPageComponent],
      providers: [
        provideRouter([]),
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap({}) } } },
        { provide: AuthService, useValue: { hasAnyRole: () => true } },
        { provide: ApiErrorService, useValue: { message: () => 'error' } },
        { provide: ProjectService, useValue: { findAll: () => of({ data: { content: [] } }) } },
        { provide: DailyLogService, useValue: { findAll: () => of({ data: { content: [] } }), create: () => of({ data: {} }) } }
      ]
    }).compileComponents();

    const fixture = TestBed.createComponent(DailyLogsPageComponent);
    const component = fixture.componentInstance;
    component.logForm.patchValue({ projectId: 'project-1', logDate: '', workerCount: -1, summary: '', activities: '' });

    expect(component.logForm.invalid).toBeTrue();
    expect(component.logForm.controls.logDate.hasError('required')).toBeTrue();
    expect(component.logForm.controls.workerCount.hasError('min')).toBeTrue();

    component.logForm.patchValue({ logDate: '2026-06-26', workerCount: 0 });
    component.saveLog();
    expect(component.errorMessage).toBe('Daily log requires summary or activities.');
  });
});
