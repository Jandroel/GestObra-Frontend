import { Component, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/auth/services/auth.service';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { TopbarComponent } from '../topbar/topbar.component';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [RouterOutlet, SidebarComponent, TopbarComponent],
  template: `
    <div class="app-shell">
      <app-sidebar />
      <div class="main-area">
        <app-topbar />
        <main>
          <router-outlet />
        </main>
      </div>
    </div>
  `,
  styles: `
    .app-shell {
      min-height: 100vh;
      display: grid;
      grid-template-columns: var(--sidebar-width) minmax(0, 1fr);
    }

    .main-area {
      min-width: 0;
    }

    main {
      padding: 24px;
    }

    @media (max-width: 860px) {
      .app-shell {
        grid-template-columns: 1fr;
      }

      main {
        padding: 18px;
      }
    }
  `
})
export class ShellComponent implements OnInit {
  constructor(private readonly authService: AuthService) {}

  ngOnInit(): void {
    if (!this.authService.currentUserSnapshot()) {
      this.authService.loadCurrentUser().subscribe();
    }
  }
}
