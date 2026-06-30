import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { RoleName } from '../../core/auth/models/auth.models';
import { AuthService } from '../../core/auth/services/auth.service';
import { LanguageService } from '../../core/i18n/language.service';

interface NavItem {
  labelKey: string;
  route: string;
  icon: string;
  roles?: RoleName[];
}

@Component({
  selector: 'app-topbar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <header class="topbar">
      <button class="menu-button" type="button" (click)="mobileMenuOpen = !mobileMenuOpen" aria-label="Open navigation">
        <i class="pi" [ngClass]="mobileMenuOpen ? 'pi-times' : 'pi-bars'"></i>
      </button>

      <div class="mobile-brand">
        <span class="brand-mark">GO</span>
        <span>GestObra</span>
      </div>

      <div class="user-panel" *ngIf="authService.currentUser$ | async as user">
        <div class="user-meta">
          <strong>{{ user.fullName }}</strong>
          <span>{{ language.role(user.roles[0] || 'USER') }}</span>
        </div>
        <button class="btn btn-secondary" type="button" (click)="authService.logout()">
          <i class="pi pi-sign-out"></i>
          {{ language.t('topbar.logout') }}
        </button>
      </div>

      <nav class="mobile-menu" *ngIf="mobileMenuOpen">
        <a
          *ngFor="let item of visibleItems"
          [routerLink]="item.route"
          routerLinkActive="active"
          (click)="mobileMenuOpen = false"
        >
          <i class="pi" [ngClass]="item.icon"></i>
          <span>{{ language.t(item.labelKey) }}</span>
        </a>
      </nav>
    </header>
  `,
  styles: `
    .topbar {
      position: sticky;
      top: 0;
      z-index: 10;
      display: flex;
      align-items: center;
      justify-content: space-between;
      min-height: var(--topbar-height);
      padding: 0 24px;
      border-bottom: 1px solid var(--color-border);
      background: rgba(255, 255, 255, 0.92);
      backdrop-filter: blur(12px);
    }

    .menu-button {
      display: none;
      align-items: center;
      justify-content: center;
      width: 40px;
      height: 40px;
      border: 1px solid var(--color-border);
      border-radius: 8px;
      background: #ffffff;
      color: var(--color-text);
    }

    .mobile-brand {
      display: none;
      align-items: center;
      gap: 10px;
      font-weight: 800;
    }

    .brand-mark {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 34px;
      height: 34px;
      border-radius: 8px;
      background: var(--color-primary);
      color: #ffffff;
      font-size: 0.78rem;
      letter-spacing: 0;
    }

    .user-panel {
      margin-left: auto;
      display: flex;
      align-items: center;
      gap: 14px;
    }

    .user-meta {
      display: grid;
      justify-items: end;
      gap: 2px;
    }

    .user-panel span {
      color: var(--color-text-muted);
      font-size: 0.78rem;
      font-weight: 800;
    }

    .mobile-menu {
      display: none;
    }

    @media (max-width: 860px) {
      .topbar {
        position: sticky;
        padding: 0 18px;
        gap: 12px;
      }

      .menu-button,
      .mobile-brand {
        display: flex;
      }

      .user-meta {
        display: none;
      }

      .user-panel {
        margin-left: auto;
        gap: 8px;
      }

      .user-panel .btn {
        min-width: 40px;
        padding: 0 10px;
      }

      .mobile-menu {
        position: absolute;
        top: calc(var(--topbar-height) + 8px);
        left: 12px;
        right: 12px;
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 6px;
        max-height: calc(100vh - var(--topbar-height) - 24px);
        overflow-y: auto;
        border: 1px solid var(--color-border);
        border-radius: 8px;
        padding: 10px;
        background: #ffffff;
        box-shadow: 0 24px 48px rgba(15, 23, 42, 0.18);
      }

      .mobile-menu a {
        display: flex;
        align-items: center;
        gap: 9px;
        min-height: 42px;
        border-radius: 8px;
        padding: 0 10px;
        color: var(--color-text);
        font-weight: 800;
      }

      .mobile-menu a.active,
      .mobile-menu a:hover {
        background: rgba(29, 78, 216, 0.10);
        color: var(--color-primary);
      }
    }

    @media (max-width: 520px) {
      .mobile-brand span:last-child {
        display: none;
      }

      .mobile-menu {
        grid-template-columns: 1fr;
      }
    }
  `
})
export class TopbarComponent {
  mobileMenuOpen = false;

  private readonly items: NavItem[] = [
    { labelKey: 'nav.dashboard', route: '/dashboard', icon: 'pi-chart-line' },
    { labelKey: 'nav.users', route: '/users', icon: 'pi-users', roles: ['ADMIN', 'MANAGER'] },
    { labelKey: 'nav.roles', route: '/roles', icon: 'pi-shield', roles: ['ADMIN', 'MANAGER'] },
    { labelKey: 'nav.clients', route: '/clients', icon: 'pi-building', roles: ['ADMIN', 'MANAGER', 'SUPERVISOR'] },
    { labelKey: 'nav.projects', route: '/projects', icon: 'pi-briefcase', roles: ['ADMIN', 'MANAGER', 'SUPERVISOR', 'WAREHOUSE_MANAGER', 'CLIENT'] },
    { labelKey: 'nav.workers', route: '/workers', icon: 'pi-id-card', roles: ['ADMIN', 'MANAGER', 'SUPERVISOR'] },
    { labelKey: 'nav.materials', route: '/materials', icon: 'pi-box', roles: ['ADMIN', 'MANAGER', 'SUPERVISOR', 'WAREHOUSE_MANAGER'] },
    { labelKey: 'nav.inventory', route: '/inventory/summary', icon: 'pi-warehouse', roles: ['ADMIN', 'MANAGER', 'SUPERVISOR', 'WAREHOUSE_MANAGER'] },
    { labelKey: 'nav.suppliers', route: '/suppliers', icon: 'pi-truck', roles: ['ADMIN', 'MANAGER', 'WAREHOUSE_MANAGER'] },
    { labelKey: 'nav.purchases', route: '/purchases', icon: 'pi-shopping-cart', roles: ['ADMIN', 'MANAGER', 'WAREHOUSE_MANAGER'] },
    { labelKey: 'nav.progress', route: '/progress', icon: 'pi-camera', roles: ['ADMIN', 'MANAGER', 'SUPERVISOR'] },
    { labelKey: 'nav.tasks', route: '/tasks', icon: 'pi-list-check', roles: ['ADMIN', 'MANAGER', 'SUPERVISOR', 'WAREHOUSE_MANAGER'] },
    { labelKey: 'nav.dailyLogs', route: '/daily-logs', icon: 'pi-calendar', roles: ['ADMIN', 'MANAGER', 'SUPERVISOR', 'WAREHOUSE_MANAGER'] },
    { labelKey: 'nav.costs', route: '/costs', icon: 'pi-dollar', roles: ['ADMIN', 'MANAGER'] },
    { labelKey: 'nav.reports', route: '/reports', icon: 'pi-file', roles: ['ADMIN', 'MANAGER', 'SUPERVISOR', 'WAREHOUSE_MANAGER'] }
  ];

  constructor(readonly authService: AuthService, readonly language: LanguageService) {}

  get visibleItems(): NavItem[] {
    return this.items.filter((item) => !item.roles || this.authService.hasAnyRole(item.roles));
  }
}
