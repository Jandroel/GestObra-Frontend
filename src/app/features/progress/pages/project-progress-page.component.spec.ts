import { TestBed } from '@angular/core/testing';
import { convertToParamMap, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { AuthService } from '../../../core/auth/services/auth.service';
import { ApiErrorService } from '../../../core/error/api-error.service';
import { ProjectService } from '../../projects/services/project.service';
import { ProgressEvidenceService } from '../services/progress-evidence.service';
import { ProgressReportService } from '../services/progress-report.service';
import { ProjectProgressPageComponent } from './project-progress-page.component';
import { ActivatedRoute } from '@angular/router';

describe('ProjectProgressPageComponent', () => {
  it('should validate required progress fields and percentage range', async () => {
    await TestBed.configureTestingModule({
      imports: [ProjectProgressPageComponent],
      providers: [
        provideRouter([]),
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap({ id: 'project-1' }) } } },
        { provide: AuthService, useValue: { hasAnyRole: () => true } },
        { provide: ApiErrorService, useValue: { message: () => 'error' } },
        {
          provide: ProjectService,
          useValue: { findById: () => of({ data: { id: 'project-1', code: 'PRJ', name: 'Project', progressPercentage: 30 } }) }
        },
        {
          provide: ProgressReportService,
          useValue: {
            timeline: () => of({ data: { projectId: 'project-1', projectName: 'Project', currentProgressPercentage: 30, reports: [] } }),
            create: () => of({ data: {} }),
            update: () => of({ data: {} }),
            updateStatus: () => of({ data: {} })
          }
        },
        { provide: ProgressEvidenceService, useValue: { upload: () => of({ data: {} }), delete: () => of({ data: null }) } }
      ]
    }).compileComponents();

    const fixture = TestBed.createComponent(ProjectProgressPageComponent);
    const component = fixture.componentInstance;
    component.progressForm.patchValue({ reportDate: '', percentage: 101, description: '' });

    expect(component.progressForm.invalid).toBeTrue();
    expect(component.progressForm.controls.reportDate.hasError('required')).toBeTrue();
    expect(component.progressForm.controls.percentage.hasError('max')).toBeTrue();
    expect(component.progressForm.controls.description.hasError('required')).toBeTrue();
  });
});
