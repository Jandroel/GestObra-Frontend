import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-access-denied',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="system-page panel">
      <i class="pi pi-lock"></i>
      <h1>Access denied</h1>
      <p>Your current role cannot open this section.</p>
      <a class="btn btn-primary" routerLink="/dashboard">Back to dashboard</a>
    </section>
  `,
  styles: `
    .system-page {
      display: grid;
      justify-items: center;
      gap: 12px;
      max-width: 520px;
      margin: 48px auto;
      padding: 36px;
      text-align: center;
    }

    i {
      color: var(--color-error);
      font-size: 1.8rem;
    }

    h1,
    p {
      margin: 0;
    }

    p {
      color: var(--color-text-muted);
    }
  `
})
export class AccessDeniedComponent {}
