import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { AuthService } from '../../../core/auth/services/auth.service';
import { UserService } from '../../../core/auth/services/user.service';
import { ApiErrorService } from '../../../core/error/api-error.service';
import { ProjectService } from '../../projects/services/project.service';
import { TaskService } from '../services/task.service';
import { TasksPageComponent } from './tasks-page.component';

describe('TasksPageComponent', () => {
  it('should validate required task fields', async () => {
    await TestBed.configureTestingModule({
      imports: [TasksPageComponent],
      providers: [
        provideRouter([]),
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap({}) } } },
        { provide: AuthService, useValue: { hasAnyRole: () => true } },
        { provide: ApiErrorService, useValue: { message: () => 'error' } },
        { provide: ProjectService, useValue: { findAll: () => of({ data: { content: [] } }) } },
        { provide: UserService, useValue: { findAll: () => of({ data: { content: [] } }) } },
        { provide: TaskService, useValue: { findAll: () => of({ data: { content: [] } }) } }
      ]
    }).compileComponents();

    const fixture = TestBed.createComponent(TasksPageComponent);
    const component = fixture.componentInstance;
    component.taskForm.patchValue({ projectId: '', title: '' });

    expect(component.taskForm.invalid).toBeTrue();
    expect(component.taskForm.controls.projectId.hasError('required')).toBeTrue();
    expect(component.taskForm.controls.title.hasError('required')).toBeTrue();
  });
});
