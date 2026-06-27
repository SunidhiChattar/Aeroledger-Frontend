import { createFeatureSelector, createSelector } from '@ngrx/store';
import { TransactionState } from './transaction.reducer';

export const selectTransactionState =
  createFeatureSelector<TransactionState>('transactions');

export const selectAllTransactions = createSelector(
  selectTransactionState,
  (state) => state.transactions,
);

export const selectTransactionsLoading = createSelector(
  selectTransactionState,
  (state) => state.loading,
);

export const selectTransactionsError = createSelector(
  selectTransactionState,
  (state) => state.error,
);

export const selectCompletedTransactions = createSelector(
  selectAllTransactions,
  (transactions) => transactions.filter((tx) => tx.status === 'COMPLETED'),
);

export const selectTransactionsByCurrency = (currency: string) =>
  createSelector(selectAllTransactions, (transactions) =>
    transactions.filter((tx) => tx.currency === currency),
  );

export const selectPortfolioValueByCurrency = (currency: string) =>
  createSelector(selectCompletedTransactions, (transactions) => {
    const filtered = transactions.filter((tx) => tx.currency === currency);
    return filtered.reduce((sum, tx) => sum + parseFloat(tx.amount), 0);
  });
