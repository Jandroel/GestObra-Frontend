import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { roleGuard } from './role.guard';

describe('roleGuard', () => {
  it('should allow users with a required role', () => {
    TestBed.configureTestingModule({
      providers: [
        {
          provide: AuthService,
          useValue: {
            currentUserSnapshot: () => ({ roles: ['MANAGER'] }),
            hasAnyRole: (roles: string[]) => roles.includes('MANAGER'),
            isAuthenticated: () => true
          }
        },
        { provide: Router, useValue: { createUrlTree: jasmine.createSpy('createUrlTree') } }
      ]
    });

    const result = TestBed.runInInjectionContext(() => roleGuard(route(['ADMIN', 'MANAGER']), state()));

    expect(result).toBeTrue();
  });

  it('should redirect users without a required role', () => {
    const deniedTree = {} as UrlTree;
    const router = { createUrlTree: jasmine.createSpy('createUrlTree').and.returnValue(deniedTree) };
    TestBed.configureTestingModule({
      providers: [
        {
          provide: AuthService,
          useValue: {
            currentUserSnapshot: () => ({ roles: ['SUPERVISOR'] }),
            hasAnyRole: (roles: string[]) => roles.includes('SUPERVISOR'),
            isAuthenticated: () => true
          }
        },
        { provide: Router, useValue: router }
      ]
    });

    const result = TestBed.runInInjectionContext(() => roleGuard(route(['ADMIN', 'MANAGER']), state()));

    expect(result).toBe(deniedTree);
    expect(router.createUrlTree).toHaveBeenCalledWith(['/access-denied']);
  });

  function route(roles: string[]): ActivatedRouteSnapshot {
    return { data: { roles } } as ActivatedRouteSnapshot;
  }

  function state(): RouterStateSnapshot {
    return {} as RouterStateSnapshot;
  }
});
