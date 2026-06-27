import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Store } from '@ngrx/store';
import { AsyncPipe } from '@angular/common';
import { selectAuthUser, selectIsAdmin } from '../core/store/auth/auth.selectors';
import { AuthActions } from '../core/store/auth/auth.actions';

@Component({
  selector: 'al-app-shell',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, AsyncPipe],
  template: `
    <div class="shell">
      <aside class="sidebar">
        <div class="sidebar-brand">
          <span class="logo-icon">◈</span>
          AeroLedger
        </div>

        <nav class="sidebar-nav">
          <a routerLink="/app/dashboard" routerLinkActive="active">Dashboard</a>
          <a routerLink="/app/wallets" routerLinkActive="active">Wallets</a>
          <a routerLink="/app/transfer" routerLinkActive="active">Transfer</a>
          <a routerLink="/app/transactions" routerLinkActive="active">Transactions</a>
          <a routerLink="/app/profile" routerLinkActive="active">Profile</a>
          @if (isAdmin$ | async) {
            <a routerLink="/app/admin" routerLinkActive="active">Compliance</a>
          }
        </nav>

        <div class="sidebar-footer">
          @if (user$ | async; as user) {
            <div class="user-info">
              <span class="user-email">{{ user.email }}</span>
              <span class="badge badge-info">{{ user.role }}</span>
            </div>
          }
          <button class="btn btn-secondary btn-full" (click)="logout()">Sign Out</button>
        </div>
      </aside>

      <main class="main-content">
        <router-outlet />
      </main>
    </div>
  `,
  styles: [
    `
      .shell { display: flex; min-height: 100vh; }
      .sidebar {
        width: 260px; background: var(--bg-secondary); border-right: 1px solid var(--border);
        display: flex; flex-direction: column; padding: 1.5rem 1rem; flex-shrink: 0;
      }
      .sidebar-brand {
        font-size: 1.125rem; font-weight: 700; display: flex; align-items: center;
        gap: 0.5rem; padding: 0 0.75rem 1.5rem; border-bottom: 1px solid var(--border);
        margin-bottom: 1rem;
      }
      .logo-icon { color: var(--accent); font-size: 1.25rem; }
      .sidebar-nav { display: flex; flex-direction: column; gap: 0.25rem; flex: 1; }
      .sidebar-nav a {
        padding: 0.75rem 1rem; border-radius: var(--radius-sm); color: var(--text-secondary);
        text-decoration: none; font-weight: 500; transition: all 0.15s;
      }
      .sidebar-nav a:hover { background: var(--bg-card); color: var(--text-primary); text-decoration: none; }
      .sidebar-nav a.active { background: var(--accent-dim); color: var(--accent); }
      .sidebar-footer { border-top: 1px solid var(--border); padding-top: 1rem; }
      .user-info { margin-bottom: 0.75rem; padding: 0 0.25rem; }
      .user-email { display: block; font-size: 0.8125rem; color: var(--text-secondary); margin-bottom: 0.375rem; word-break: break-all; }
      .main-content { flex: 1; padding: 2rem; overflow-y: auto; background: var(--bg-primary); }
      @media (max-width: 768px) {
        .shell { flex-direction: column; }
        .sidebar { width: 100%; }
        .sidebar-nav { flex-direction: row; flex-wrap: wrap; }
      }
    `,
  ],
})
export class AppShellComponent {
  private readonly store = inject(Store);

  readonly user$ = this.store.select(selectAuthUser);
  readonly isAdmin$ = this.store.select(selectIsAdmin);

  logout(): void {
    this.store.dispatch(AuthActions.logout());
  }
}
