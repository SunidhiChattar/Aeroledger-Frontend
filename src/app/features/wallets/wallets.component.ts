import { Component, inject, OnInit, signal } from '@angular/core';
import { WalletApiService } from '../../core/services/wallet-api.service';
import { Wallet } from '../../core/models/auth.models';
import { CryptoFormatPipe } from '../../shared/pipes/crypto-format.pipe';

@Component({
  selector: 'al-wallets',
  standalone: true,
  imports: [CryptoFormatPipe],
  template: `
    <div class="wallets-page">
      <header class="page-header">
        <h1>My Wallets</h1>
        <p>Manage your fractional asset wallets</p>
      </header>

      <div class="stat-grid">
        @for (wallet of wallets(); track wallet.id) {
          <div class="wallet-card card">
            <div class="wallet-currency">{{ wallet.currency }}</div>
            <div class="wallet-balance">{{ wallet.balance | cryptoFormat: wallet.currency : 4 : 8 }}</div>
            <div class="wallet-id">ID: {{ wallet.id.slice(0, 8) }}…</div>
          </div>
        }
      </div>

      @if (wallets().length === 0 && !loading()) {
        <div class="empty-state card">No wallets found.</div>
      }

      @if (message()) {
        <div class="form-error" style="margin-top: 1rem;">{{ message() }}</div>
      }
      @if (success()) {
        <div style="color: var(--accent); margin-top: 1rem;">{{ success() }}</div>
      }
    </div>
  `,
  styles: [
    `
      .wallet-card { text-align: center; }
      .wallet-currency {
        font-size: 0.875rem; font-weight: 700; color: var(--accent);
        text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 0.75rem;
      }
      .wallet-balance { font-size: 1.5rem; font-weight: 700; margin-bottom: 0.5rem; }
      .wallet-id { font-size: 0.75rem; color: var(--text-muted); font-family: monospace; }
    `,
  ],
})
export class WalletsComponent implements OnInit {
  private readonly walletApi = inject(WalletApiService);

  readonly wallets = signal<Wallet[]>([]);
  readonly loading = signal(true);
  readonly message = signal('');
  readonly success = signal('');

  ngOnInit(): void {
    this.loadWallets();
  }

  loadWallets(): void {
    this.loading.set(true);
    this.walletApi.list().subscribe({
      next: (w) => {
        this.wallets.set(w);
        this.loading.set(false);
      },
      error: (err) => {
        this.message.set(err.error?.message ?? 'Failed to load wallets');
        this.loading.set(false);
      },
    });
  }
}
