import { Component, inject, OnInit, signal } from '@angular/core';
import { AsyncPipe, CurrencyPipe } from '@angular/common';
import { Store } from '@ngrx/store';
import { selectAuthUser } from '../../core/store/auth/auth.selectors';
import { WalletApiService } from '../../core/services/wallet-api.service';
import { PortfolioSummary } from '../../core/models/auth.models';
import { CryptoFormatPipe } from '../../shared/pipes/crypto-format.pipe';

@Component({
  selector: 'al-profile',
  standalone: true,
  imports: [AsyncPipe, CurrencyPipe, CryptoFormatPipe],
  template: `
    <div class="profile-page">
      <header class="page-header">
        <h1>Profile</h1>
        <p>Account details and KYC status</p>
      </header>

      @if (user$ | async; as user) {
        <div class="grid-2">
          <section class="card">
            <h2>Account</h2>
            <dl class="detail-list">
              <dt>Email</dt><dd>{{ user.email }}</dd>
              <dt>Role</dt><dd><span class="badge badge-info">{{ user.role }}</span></dd>
              <dt>KYC Status</dt>
              <dd><span class="badge" [class]="kycClass(user.kycStatus)">{{ user.kycStatus }}</span></dd>
              <dt>User ID</dt><dd><code>{{ user.id }}</code></dd>
            </dl>
          </section>

          <section class="card">
            <h2>Portfolio Summary</h2>
            @if (portfolio(); as p) {
              <dl class="detail-list">
                <dt>Total Value (USD est.)</dt>
                <dd class="accent">{{ p.totalUsdEstimate | currency:'USD':'symbol':'1.2-2' }}</dd>
                <dt>Wallets</dt><dd>{{ p.totalWallets }}</dd>
              </dl>
              @for (w of p.balances; track w.id) {
                <div class="balance-row">
                  <span>{{ w.currency }}</span>
                  <span>{{ w.balance | cryptoFormat: w.currency : 4 : 8 }}</span>
                </div>
              }
            }
          </section>
        </div>
      }
    </div>
  `,
  styles: [
    `
      .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; }
      h2 { margin: 0 0 1.25rem; font-size: 1.125rem; }
      .detail-list { display: grid; grid-template-columns: auto 1fr; gap: 0.75rem 1.5rem; }
      dt { color: var(--text-muted); font-size: 0.875rem; }
      dd { margin: 0; }
      dd.accent { color: var(--accent); font-size: 1.5rem; font-weight: 700; }
      code { font-size: 0.8125rem; color: var(--text-secondary); }
      .balance-row {
        display: flex; justify-content: space-between; padding: 0.625rem 0;
        border-bottom: 1px solid var(--border);
      }
      @media (max-width: 768px) { .grid-2 { grid-template-columns: 1fr; } }
    `,
  ],
})
export class ProfileComponent implements OnInit {
  private readonly store = inject(Store);
  private readonly walletApi = inject(WalletApiService);

  readonly user$ = this.store.select(selectAuthUser);
  readonly portfolio = signal<PortfolioSummary | null>(null);

  ngOnInit(): void {
    this.walletApi.portfolio().subscribe({
      next: (p) => this.portfolio.set(p),
    });
  }

  kycClass(status: string): string {
    const map: Record<string, string> = {
      APPROVED: 'badge-success',
      PENDING: 'badge-warning',
      REJECTED: 'badge-danger',
    };
    return map[status] ?? 'badge-info';
  }
}
