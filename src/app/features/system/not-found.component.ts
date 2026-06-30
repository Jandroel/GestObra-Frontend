import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="system-page panel">
      <i class="pi pi-compass"></i>
      <h1>Page not found</h1>
      <p>The requested route is not available.</p>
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
      color: var(--color-primary);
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
export class NotFoundComponent {}
