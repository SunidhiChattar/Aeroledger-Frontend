import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { WalletApiService } from '../../core/services/wallet-api.service';
import { TransactionApiService } from '../../core/services/transaction-api.service';
import { PortfolioStore } from '../../core/services/portfolio.store';
import { Wallet } from '../../core/models/auth.models';
import { CryptoFormatPipe } from '../../shared/pipes/crypto-format.pipe';

@Component({
  selector: 'al-transfer',
  standalone: true,
  imports: [ReactiveFormsModule, CryptoFormatPipe],
  template: `
    <div class="transfer-page">
      <header class="page-header">
        <h1>Transfer Assets</h1>
        <p>Send fractional assets between wallets instantly</p>
      </header>

      <div class="card" style="max-width: 560px;">
        <form [formGroup]="form" (ngSubmit)="submit()">
          <div class="form-group">
            <label>From Wallet</label>
            <select class="form-control" formControlName="senderWalletId" (change)="onSenderChange()">
              <option value="">Select sender wallet</option>
              @for (w of wallets(); track w.id) {
                <option [value]="w.id">{{ w.currency }} — {{ w.balance | cryptoFormat: w.currency : 4 : 6 }}</option>
              }
            </select>
          </div>

          <div class="form-group">
            <label>To Wallet</label>
            <select class="form-control" formControlName="receiverWalletId">
              <option value="">Select receiver wallet</option>
              @for (w of receiverOptions(); track w.id) {
                <option [value]="w.id">{{ w.currency }} — {{ w.balance | cryptoFormat: w.currency : 4 : 6 }}</option>
              }
            </select>
            <small style="color: var(--text-muted); display: block; margin-top: 0.5rem;">
              Select one of your other wallets, or paste any wallet UUID below.
            </small>
          </div>

          <div class="form-group">
            <label>Or paste Wallet UUID</label>
            <input class="form-control" formControlName="manualReceiverId" placeholder="External wallet UUID" (input)="onManualReceiver()" />
          </div>

          <div class="form-group">
            <label>Amount</label>
            <input class="form-control" formControlName="amount" type="text" placeholder="0.0000" />
          </div>

          <div class="form-group">
            <label>Currency</label>
            <input class="form-control" formControlName="currency" readonly />
          </div>

          @if (error()) {
            <div class="form-error">{{ error() }}</div>
          }
          @if (success()) {
            <div class="success-msg">{{ success() }}</div>
          }

          <button type="submit" class="btn btn-primary btn-full" [disabled]="form.invalid || submitting()">
            {{ submitting() ? 'Processing…' : 'Send Transfer' }}
          </button>
        </form>
      </div>
    </div>
  `,
  styles: [
    `
      .success-msg { color: var(--accent); margin-bottom: 1rem; font-weight: 500; }
    `,
  ],
})
export class TransferComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly walletApi = inject(WalletApiService);
  private readonly transactionApi = inject(TransactionApiService);
  private readonly portfolioStore = inject(PortfolioStore);

  readonly wallets = signal<Wallet[]>([]);
  readonly submitting = signal(false);
  readonly error = signal('');
  readonly success = signal('');

  readonly receiverOptions = computed(() => {
    const senderId = this.form.get('senderWalletId')?.value;
    const currency = this.form.get('currency')?.value;
    return this.wallets().filter(
      (w) => w.id !== senderId && (!currency || w.currency === currency),
    );
  });

  readonly form = this.fb.nonNullable.group({
    senderWalletId: ['', Validators.required],
    receiverWalletId: [''],
    manualReceiverId: [''],
    amount: ['', [Validators.required, Validators.pattern(/^\d+(\.\d{1,4})?$/)]],
    currency: ['', Validators.required],
  });

  ngOnInit(): void {
    this.walletApi.list().subscribe({ next: (w) => this.wallets.set(w) });
  }

  onSenderChange(): void {
    const id = this.form.get('senderWalletId')!.value;
    const wallet = this.wallets().find((w) => w.id === id);
    if (wallet) {
      this.form.patchValue({ currency: wallet.currency, receiverWalletId: '', manualReceiverId: '' });
    }
  }

  onManualReceiver(): void {
    const manual = this.form.get('manualReceiverId')!.value;
    if (manual) {
      this.form.patchValue({ receiverWalletId: manual });
    }
  }

  submit(): void {
    const receiverId =
      this.form.get('manualReceiverId')!.value || this.form.get('receiverWalletId')!.value;

    if (!receiverId) {
      this.error.set('Please select or enter a receiver wallet');
      return;
    }

    this.submitting.set(true);
    this.error.set('');
    this.success.set('');

    this.transactionApi
      .create({
        senderWalletId: this.form.get('senderWalletId')!.value,
        receiverWalletId: receiverId,
        amount: this.form.get('amount')!.value,
        currency: this.form.get('currency')!.value,
      })
      .subscribe({
        next: (tx) => {
          this.success.set(`Transfer ${tx.status}! ID: ${tx.id.slice(0, 8)}…`);
          this.portfolioStore.loadTransactions();
          this.walletApi.list().subscribe((w) => this.wallets.set(w));
          this.form.patchValue({ amount: '', receiverWalletId: '', manualReceiverId: '' });
          this.submitting.set(false);
        },
        error: (err) => {
          this.error.set(err.error?.message ?? 'Transfer failed');
          this.submitting.set(false);
        },
      });
  }
}
