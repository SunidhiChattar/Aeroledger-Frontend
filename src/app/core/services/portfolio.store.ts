import { Injectable, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  selectAllTransactions,
  selectCompletedTransactions,
  selectTransactionsLoading,
  selectTransactionsError,
  selectPortfolioValueByCurrency,
  TransactionActions,
} from '../store/transactions';
import { LedgerTransaction } from '../models/ledger.models';

@Injectable({ providedIn: 'root' })
export class PortfolioStore {
  private readonly store = inject(Store);

  /** Read-only signal derived from NgRx transaction selector stream */
  readonly transactions = toSignal(this.store.select(selectAllTransactions), {
    initialValue: [] as LedgerTransaction[],
  });

  readonly completedTransactions = toSignal(
    this.store.select(selectCompletedTransactions),
    { initialValue: [] as LedgerTransaction[] },
  );

  readonly loading = toSignal(this.store.select(selectTransactionsLoading), {
    initialValue: false,
  });

  readonly error = toSignal(this.store.select(selectTransactionsError), {
    initialValue: null as string | null,
  });

  portfolioValue(currency: string) {
    return toSignal(this.store.select(selectPortfolioValueByCurrency(currency)), {
      initialValue: 0,
    });
  }

  loadTransactions(): void {
    this.store.dispatch(TransactionActions.loadTransactions());
  }

  addTransaction(transaction: LedgerTransaction): void {
    this.store.dispatch(TransactionActions.addTransaction({ transaction }));
  }

  clearTransactions(): void {
    this.store.dispatch(TransactionActions.clearTransactions());
  }
}
