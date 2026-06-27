import { Component, inject, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { PortfolioStore } from '../../core/services/portfolio.store';
import { CryptoFormatPipe } from '../../shared/pipes/crypto-format.pipe';

@Component({
  selector: 'al-transactions',
  standalone: true,
  imports: [DatePipe, CryptoFormatPipe],
  template: `
    <div class="transactions-page">
      <header class="page-header">
        <h1>Transaction History</h1>
        <p>Immutable ledger records for your account</p>
      </header>

      <div class="card">
        @if (portfolioStore.loading()) {
          <div class="empty-state">Loading transactions…</div>
        } @else if (portfolioStore.error()) {
          <div class="form-error">{{ portfolioStore.error() }}</div>
        } @else if (portfolioStore.transactions().length === 0) {
          <div class="empty-state">No transactions recorded yet.</div>
        } @else {
          <table class="data-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Transaction ID</th>
                <th>Amount</th>
                <th>Currency</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              @for (tx of portfolioStore.transactions(); track tx.id) {
                <tr>
                  <td>{{ tx.createdAt | date:'medium' }}</td>
                  <td><code>{{ tx.id.slice(0, 12) }}…</code></td>
                  <td>{{ tx.amount | cryptoFormat: tx.currency : 4 : 8 }}</td>
                  <td>{{ tx.currency }}</td>
                  <td><span class="badge" [class]="statusClass(tx.status)">{{ tx.status }}</span></td>
                </tr>
              }
            </tbody>
          </table>
        }
      </div>
    </div>
  `,
})
export class TransactionsComponent implements OnInit {
  readonly portfolioStore = inject(PortfolioStore);

  ngOnInit(): void {
    this.portfolioStore.loadTransactions();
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
