import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { AuthService } from '../../../core/auth/services/auth.service';
import { ApiErrorService } from '../../../core/error/api-error.service';
import { ClientService } from '../services/client.service';
import { ClientsPageComponent } from './clients-page.component';

describe('ClientsPageComponent', () => {
  it('should require client name', async () => {
    await TestBed.configureTestingModule({
      imports: [ClientsPageComponent],
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: { hasAnyRole: () => true } },
        { provide: ApiErrorService, useValue: { message: () => 'error' } },
        {
          provide: ClientService,
          useValue: {
            findAll: () => of({ data: { content: [] } }),
            create: () => of({ data: {} })
          }
        }
      ]
    }).compileComponents();

    const fixture = TestBed.createComponent(ClientsPageComponent);
    const component = fixture.componentInstance;
    component.clientForm.patchValue({ name: '' });

    expect(component.clientForm.invalid).toBeTrue();
    expect(component.clientForm.controls.name.hasError('required')).toBeTrue();
  });
});
