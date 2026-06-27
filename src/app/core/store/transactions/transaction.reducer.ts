import { createReducer, on } from '@ngrx/store';
import { LedgerTransaction } from '../../models/ledger.models';
import { TransactionActions } from './transaction.actions';

export interface TransactionState {
  transactions: readonly LedgerTransaction[];
  loading: boolean;
  error: string | null;
}

export const initialTransactionState: TransactionState = {
  transactions: [],
  loading: false,
  error: null,
};

export const transactionReducer = createReducer(
  initialTransactionState,
  on(TransactionActions.loadTransactions, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(TransactionActions.loadTransactionsSuccess, (state, { transactions }) => ({
    ...state,
    loading: false,
    transactions: Object.freeze([...transactions]) as readonly LedgerTransaction[],
  })),
  on(TransactionActions.loadTransactionsFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),
  on(TransactionActions.addTransaction, (state, { transaction }) => ({
    ...state,
    transactions: Object.freeze([transaction, ...state.transactions]) as readonly LedgerTransaction[],
  })),
  on(TransactionActions.clearTransactions, () => ({
    ...initialTransactionState,
  })),
);
