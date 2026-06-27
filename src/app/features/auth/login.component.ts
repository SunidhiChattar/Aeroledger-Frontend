import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';
import { AsyncPipe } from '@angular/common';
import { AuthActions } from '../../core/store/auth/auth.actions';
import { selectAuthError, selectAuthLoading } from '../../core/store/auth/auth.selectors';

@Component({
  selector: 'al-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, AsyncPipe],
  template: `
    <div class="auth-page">
      <div class="auth-card card">
        <div class="auth-header">
          <span class="logo-icon">◈</span>
          <h1>Welcome back</h1>
          <p>Sign in to your AeroLedger account</p>
        </div>

        <form [formGroup]="form" (ngSubmit)="submit()">
          <div class="form-group">
            <label for="email">Email</label>
            <input id="email" type="email" class="form-control" formControlName="email" placeholder="you@example.com" />
          </div>
          <div class="form-group">
            <label for="password">Password</label>
            <input id="password" type="password" class="form-control" formControlName="password" placeholder="••••••••" />
          </div>

          @if (error$ | async; as error) {
            <div class="form-error">{{ error }}</div>
          }

          <button type="submit" class="btn btn-primary btn-full" [disabled]="form.invalid || (loading$ | async)">
            {{ (loading$ | async) ? 'Signing in…' : 'Sign In' }}
          </button>
        </form>

        <p class="auth-footer">
          Don't have an account? <a routerLink="/register">Create one</a>
        </p>
        <p class="demo-hint">
          Demo: trader&#64;aeroledger.io / Password123!
        </p>
      </div>
    </div>
  `,
  styles: [
    `
      .auth-page {
        min-height: 100vh; display: flex; align-items: center; justify-content: center;
        padding: 2rem; background: linear-gradient(135deg, #0b1120 0%, #1e293b 100%);
      }
      .auth-card { width: 100%; max-width: 420px; }
      .auth-header { text-align: center; margin-bottom: 2rem; }
      .logo-icon { font-size: 2.5rem; color: var(--accent); display: block; margin-bottom: 1rem; }
      .auth-header h1 { margin: 0 0 0.5rem; font-size: 1.5rem; }
      .auth-header p { margin: 0; color: var(--text-secondary); }
      .auth-footer { text-align: center; margin-top: 1.5rem; color: var(--text-secondary); font-size: 0.9375rem; }
      .demo-hint { text-align: center; margin-top: 1rem; font-size: 0.8125rem; color: var(--text-muted); }
    `,
  ],
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly store = inject(Store);

  readonly loading$ = this.store.select(selectAuthLoading);
  readonly error$ = this.store.select(selectAuthError);

  readonly form = this.fb.nonNullable.group({
    email: ['trader@aeroledger.io', [Validators.required, Validators.email]],
    password: ['Password123!', [Validators.required, Validators.minLength(8)]],
  });

  submit(): void {
    if (this.form.invalid) return;
    const { email, password } = this.form.getRawValue();
    this.store.dispatch(AuthActions.login({ email, password }));
  }
}
