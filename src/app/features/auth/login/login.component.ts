import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../../core/auth/services/auth.service';
import { ApiErrorService } from '../../../core/error/api-error.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <main class="login-page">
      <section class="login-visual">
        <div class="brand">
          <span class="brand-mark">GO</span>
          <span>GestObra</span>
        </div>

        <div class="visual-copy">
          <span>Construction operations</span>
          <h1>Field control with financial discipline.</h1>
          <p>Project progress, inventory, purchases and costs in one secure workspace.</p>
        </div>

        <div class="ops-strip" aria-label="Operational scope">
          <div>
            <i class="pi pi-building"></i>
            <strong>Projects</strong>
            <span>Progress and budget control</span>
          </div>
          <div>
            <i class="pi pi-box"></i>
            <strong>Warehouse</strong>
            <span>Stock and purchase flow</span>
          </div>
          <div>
            <i class="pi pi-chart-line"></i>
            <strong>Reports</strong>
            <span>Operational visibility</span>
          </div>
        </div>
      </section>

      <section class="login-panel">
        <div class="panel-shell">
          <div class="panel-heading">
            <span class="secure-pill"><i class="pi pi-lock"></i> Secure access</span>
            <h2>Sign in to GestObra</h2>
            <p>Authorized personnel only.</p>
          </div>

          <form [formGroup]="form" (ngSubmit)="submit()">
            <div class="form-field">
              <label for="email">Email</label>
              <div class="input-shell">
                <i class="pi pi-envelope"></i>
                <input id="email" type="email" formControlName="email" autocomplete="email" placeholder="name@company.com">
              </div>
              <span class="field-error" *ngIf="form.controls.email.touched && form.controls.email.invalid">
                Enter a valid email.
              </span>
            </div>

            <div class="form-field">
              <label for="password">Password</label>
              <div class="input-shell">
                <i class="pi pi-key"></i>
                <input id="password" type="password" formControlName="password" autocomplete="current-password" placeholder="Password">
              </div>
              <span class="field-error" *ngIf="form.controls.password.touched && form.controls.password.invalid">
                Password is required.
              </span>
            </div>

            <p class="field-error auth-error" *ngIf="errorMessage">{{ errorMessage }}</p>

            <button class="btn btn-primary" type="submit" [disabled]="loading">
              <i class="pi" [ngClass]="loading ? 'pi-spin pi-spinner' : 'pi-sign-in'"></i>
              {{ loading ? 'Signing in' : 'Sign in' }}
            </button>
          </form>
        </div>
      </section>
    </main>
  `,
  styles: `
    .login-page {
      min-height: 100vh;
      display: grid;
      grid-template-columns: minmax(0, 1fr) minmax(420px, 34vw);
      background: #050609;
    }

    .login-visual {
      position: relative;
      display: grid;
      align-content: space-between;
      min-height: 100vh;
      padding: 38px;
      overflow: hidden;
      background:
        linear-gradient(90deg, rgba(5, 6, 9, 0.28), rgba(5, 6, 9, 0.78)),
        url('/assets/auth/gestobra-login-hero.svg') center / cover no-repeat;
      color: #ffffff;
    }

    .login-visual::after {
      content: '';
      position: absolute;
      inset: 0;
      background:
        linear-gradient(180deg, rgba(5, 6, 9, 0.10), rgba(5, 6, 9, 0.72)),
        radial-gradient(circle at 88% 12%, rgba(226, 29, 47, 0.28), transparent 34%);
      pointer-events: none;
    }

    .brand,
    .visual-copy,
    .ops-strip {
      position: relative;
      z-index: 1;
    }

    .brand {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 1.05rem;
      font-weight: 800;
    }

    .brand-mark {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 38px;
      height: 38px;
      border-radius: 8px;
      background: #e21d2f;
      color: #ffffff;
      font-size: 0.8rem;
      letter-spacing: 0;
      box-shadow: 0 12px 28px rgba(226, 29, 47, 0.34);
    }

    .visual-copy {
      max-width: 620px;
      display: grid;
      gap: 14px;
      align-self: center;
      margin-bottom: 6vh;
    }

    .visual-copy span,
    .secure-pill {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      width: fit-content;
      min-height: 30px;
      border: 1px solid rgba(226, 29, 47, 0.42);
      border-radius: 999px;
      padding: 0 12px;
      background: rgba(226, 29, 47, 0.12);
      color: #fecdd3;
      font-size: 0.76rem;
      font-weight: 900;
      text-transform: uppercase;
    }

    .visual-copy h1 {
      max-width: 660px;
      margin: 0;
      font-size: 5.1rem;
      line-height: 0.96;
      font-weight: 900;
    }

    .visual-copy p {
      max-width: 540px;
      margin: 0;
      color: rgba(255, 255, 255, 0.72);
      font-size: 1.05rem;
      font-weight: 700;
      line-height: 1.55;
    }

    .ops-strip {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 10px;
    }

    .ops-strip div {
      min-height: 118px;
      display: grid;
      align-content: end;
      gap: 7px;
      border: 1px solid rgba(255, 255, 255, 0.15);
      border-radius: 8px;
      padding: 16px;
      background: rgba(7, 8, 12, 0.56);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.06);
      backdrop-filter: blur(14px);
    }

    .ops-strip i {
      color: #fb7185;
      font-size: 1.15rem;
    }

    .ops-strip strong {
      font-size: 1rem;
    }

    .ops-strip span {
      color: rgba(255, 255, 255, 0.64);
      font-size: 0.88rem;
      font-weight: 700;
      line-height: 1.35;
    }

    .login-panel {
      display: grid;
      align-content: center;
      padding: clamp(24px, 4vw, 54px);
      background:
        linear-gradient(180deg, #ffffff, #f8fafc);
      border-left: 1px solid rgba(15, 23, 42, 0.08);
    }

    .panel-shell {
      display: grid;
      gap: 28px;
      width: min(100%, 420px);
      justify-self: center;
    }

    .panel-heading {
      display: grid;
      gap: 10px;
    }

    h2 {
      margin: 0;
      font-size: 2.15rem;
      line-height: 1.15;
      color: #080A0F;
    }

    .panel-heading p {
      margin: 0;
      color: #64748b;
      font-weight: 700;
    }

    form {
      display: grid;
      gap: 18px;
    }

    .input-shell {
      display: grid;
      grid-template-columns: 42px minmax(0, 1fr);
      align-items: center;
      min-height: 48px;
      border: 1px solid #d9e1ec;
      border-radius: 8px;
      background: #ffffff;
      transition: border-color 0.18s ease, box-shadow 0.18s ease;
    }

    .input-shell:focus-within {
      border-color: #e21d2f;
      box-shadow: 0 0 0 4px rgba(226, 29, 47, 0.12);
    }

    .input-shell i {
      color: #94a3b8;
      text-align: center;
    }

    .input-shell input {
      min-height: 46px;
      border: 0;
      padding: 0 12px 0 0;
      background: transparent;
      outline: none;
    }

    .input-shell input:focus {
      box-shadow: none;
    }

    .login-panel .btn-primary {
      min-height: 48px;
      background: #e21d2f;
      box-shadow: 0 16px 30px rgba(226, 29, 47, 0.28);
    }

    .login-panel .btn-primary:hover {
      background: #be123c;
    }

    .login-panel .btn-primary:disabled {
      opacity: 0.72;
      cursor: wait;
    }

    .auth-error {
      min-height: 20px;
      margin: 0;
    }

    @media (max-width: 1040px) {
      .login-page {
        grid-template-columns: 1fr;
      }

      .login-visual {
        min-height: 420px;
        padding: 26px;
      }

      .visual-copy {
        margin: 56px 0 28px;
      }

      .visual-copy h1 {
        font-size: 3.25rem;
      }

      .login-panel {
        border-left: 0;
        padding: 32px 24px 44px;
      }
    }

    @media (max-width: 680px) {
      .login-visual {
        min-height: 360px;
      }

      .ops-strip {
        display: none;
      }

      .panel-shell {
        width: 100%;
      }

      h2 {
        font-size: 1.8rem;
      }

      .visual-copy h1 {
        font-size: 2.35rem;
      }
    }
  `
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);

  loading = false;
  errorMessage = '';

  readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]]
  });

  constructor(
    private readonly authService: AuthService,
    private readonly apiErrorService: ApiErrorService,
    private readonly router: Router
  ) {}

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    this.authService
      .login(this.form.getRawValue())
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: () => void this.router.navigate(['/dashboard']),
        error: (error) => (this.errorMessage = this.apiErrorService.message(error))
      });
  }
}
