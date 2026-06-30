import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { AuthService } from '../../../core/auth/services/auth.service';
import { ApiErrorService } from '../../../core/error/api-error.service';
import { ClientService } from '../../clients/services/client.service';
import { ProjectService } from '../services/project.service';
import { ProjectsPageComponent } from './projects-page.component';

describe('ProjectsPageComponent', () => {
  it('should validate required project fields and budget range', async () => {
    await TestBed.configureTestingModule({
      imports: [ProjectsPageComponent],
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: { hasAnyRole: () => true } },
        { provide: ApiErrorService, useValue: { message: () => 'error' } },
        { provide: ClientService, useValue: { findAll: () => of({ data: { content: [] } }) } },
        { provide: ProjectService, useValue: { findAll: () => of({ data: { content: [] } }) } }
      ]
    }).compileComponents();

    const fixture = TestBed.createComponent(ProjectsPageComponent);
    const component = fixture.componentInstance;
    component.projectForm.patchValue({ code: '', name: '', clientId: '', estimatedBudget: -1 });

    expect(component.projectForm.invalid).toBeTrue();
    expect(component.projectForm.controls.code.hasError('required')).toBeTrue();
    expect(component.projectForm.controls.name.hasError('required')).toBeTrue();
    expect(component.projectForm.controls.clientId.hasError('required')).toBeTrue();
    expect(component.projectForm.controls.estimatedBudget.hasError('min')).toBeTrue();
  });
});
