import { Component, inject, OnInit, signal } from '@angular/core';
import { AsyncPipe, CurrencyPipe, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';
import { PortfolioStore } from '../../core/services/portfolio.store';
import { MarketTickerService } from '../../core/services/market-ticker.service';
import { WalletApiService } from '../../core/services/wallet-api.service';
import { WealthChartComponent } from './components/wealth-chart/wealth-chart.component';
import { CryptoFormatPipe } from '../../shared/pipes/crypto-format.pipe';
import { PortfolioSummary } from '../../core/models/auth.models';
import { selectAuthUser } from '../../core/store/auth/auth.selectors';

@Component({
  selector: 'al-portfolio-dashboard',
  standalone: true,
  imports: [AsyncPipe, CurrencyPipe, DatePipe, RouterLink, WealthChartComponent, CryptoFormatPipe],
  template: `
    <div class="dashboard">
      <header class="page-header">
        <h1>Portfolio Dashboard</h1>
        <p>Real-time fractional asset overview</p>
      </header>

      <div class="stat-grid">
        <div class="stat-card">
          <div class="label">Total Portfolio (USD est.)</div>
          <div class="value accent">
            {{ portfolio()?.totalUsdEstimate | currency:'USD':'symbol':'1.2-2' }}
          </div>
        </div>
        <div class="stat-card">
          <div class="label">Active Wallets</div>
          <div class="value">{{ portfolio()?.totalWallets ?? 0 }}</div>
        </div>
        <div class="stat-card">
          <div class="label">Transactions</div>
          <div class="value">{{ portfolioStore.transactions().length }}</div>
        </div>
        <div class="stat-card">
          <div class="label">KYC Status</div>
          <div class="value" style="font-size: 1.25rem;">
            @if (user$ | async; as user) {
              <span class="badge" [class]="kycClass(user.kycStatus)">{{ user.kycStatus }}</span>
            }
          </div>
        </div>
      </div>

      <div class="grid-2">
        <section class="card chart-section">
          <h2>Wealth Over Time</h2>
          <al-wealth-chart />
        </section>

        <section class="card ticker-section">
          <h2>Market Ticker</h2>
          @for (ticker of tickers$ | async; track ticker.symbol) {
            <div class="ticker-row">
              <span class="symbol">{{ ticker.symbol }}</span>
              <span class="price">{{ ticker.price | cryptoFormat: ticker.symbol : 6 : 8 }}</span>
            </div>
          }
        </section>
      </div>

      <section class="card">
        <div class="section-header">
          <h2>Recent Transactions</h2>
          <a routerLink="/app/transactions" class="btn btn-secondary">View All</a>
        </div>
        @if (portfolioStore.transactions().length === 0) {
          <div class="empty-state">No transactions yet. <a routerLink="/app/transfer">Make a transfer</a></div>
        } @else {
          <table class="data-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Amount</th>
                <th>Currency</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              @for (tx of portfolioStore.transactions().slice(0, 5); track tx.id) {
                <tr>
                  <td>{{ tx.createdAt | date:'medium' }}</td>
                  <td>{{ tx.amount | cryptoFormat: tx.currency : 4 : 6 }}</td>
                  <td>{{ tx.currency }}</td>
                  <td><span class="badge" [class]="statusClass(tx.status)">{{ tx.status }}</span></td>
                </tr>
              }
            </tbody>
          </table>
        }
      </section>
    </div>
  `,
  styles: [
    `
      .grid-2 { display: grid; grid-template-columns: 2fr 1fr; gap: 1.5rem; margin: 1.5rem 0; }
      .chart-section h2, .ticker-section h2 { margin: 0 0 1rem; font-size: 1.125rem; }
      .ticker-row {
        display: flex; justify-content: space-between; padding: 0.75rem 0;
        border-bottom: 1px solid var(--border);
      }
      .symbol { font-weight: 600; }
      .price { color: var(--accent); font-family: monospace; }
      .section-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; }
      .section-header h2 { margin: 0; font-size: 1.125rem; }
      @media (max-width: 900px) { .grid-2 { grid-template-columns: 1fr; } }
    `,
  ],
})
export class PortfolioDashboardComponent implements OnInit {
  readonly portfolioStore = inject(PortfolioStore);
  private readonly marketTicker = inject(MarketTickerService);
  private readonly walletApi = inject(WalletApiService);
  private readonly store = inject(Store);

  readonly tickers$ = this.marketTicker.tickerStream$;
  readonly portfolio = signal<PortfolioSummary | null>(null);
  readonly user$ = this.store.select(selectAuthUser);

  ngOnInit(): void {
    this.portfolioStore.loadTransactions();
    this.walletApi.portfolio().subscribe({
      next: (p) => this.portfolio.set(p),
      error: () => this.portfolio.set(null),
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

  statusClass(status: string): string {
    const map: Record<string, string> = {
      COMPLETED: 'badge-success',
      PENDING: 'badge-warning',
      FAILED: 'badge-danger',
      PROCESSING: 'badge-info',
    };
    return map[status] ?? 'badge-info';
  }
}
