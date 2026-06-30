import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/auth/services/auth.service';
import { RoleName } from '../../core/auth/models/auth.models';
import { LanguageService } from '../../core/i18n/language.service';

interface NavItem {
  labelKey: string;
  route: string;
  icon: string;
  roles?: RoleName[];
  disabled?: boolean;
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <aside class="sidebar">
      <div class="brand">
        <span class="brand-mark">GO</span>
        <span>GestObra</span>
      </div>

      <nav>
        <a
          *ngFor="let item of visibleItems"
          [routerLink]="item.disabled ? null : item.route"
          routerLinkActive="active"
          [class.disabled]="item.disabled"
        >
          <i class="pi" [ngClass]="item.icon"></i>
          <span>{{ language.t(item.labelKey) }}</span>
        </a>
      </nav>
    </aside>
  `,
  styles: `
    .sidebar {
      position: sticky;
      top: 0;
      height: 100vh;
      display: grid;
      grid-template-rows: auto 1fr;
      gap: 18px;
      padding: 20px 16px;
      background: #111827;
      color: #e5e7eb;
    }

    .brand {
      display: flex;
      align-items: center;
      gap: 10px;
      min-height: 42px;
      font-size: 1.05rem;
      font-weight: 800;
    }

    .brand-mark {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 36px;
      height: 36px;
      border-radius: 8px;
      background: var(--color-primary);
      color: #ffffff;
      font-size: 0.78rem;
      letter-spacing: 0;
    }

    nav {
      display: grid;
      align-content: start;
      gap: 4px;
      overflow-y: auto;
    }

    a {
      display: flex;
      align-items: center;
      gap: 10px;
      min-height: 40px;
      border-radius: 8px;
      padding: 0 12px;
      color: #cbd5e1;
      font-weight: 700;
    }

    a:hover,
    a.active {
      background: rgba(29, 78, 216, 0.22);
      color: #ffffff;
    }

    a.disabled {
      opacity: 0.56;
      cursor: default;
    }

    @media (max-width: 860px) {
      .sidebar {
        display: none;
      }
    }
  `
})
export class SidebarComponent {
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

  constructor(private readonly authService: AuthService, readonly language: LanguageService) {}

  get visibleItems(): NavItem[] {
    return this.items.filter((item) => !item.roles || this.authService.hasAnyRole(item.roles));
  }
}
