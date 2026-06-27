import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { catchError, exhaustMap, map } from 'rxjs/operators';
import { TransactionActions } from './transaction.actions';
import { TransactionApiService } from '../../services/transaction-api.service';
import { LedgerTransaction } from '../../models/ledger.models';

function mapTransaction(tx: LedgerTransaction & { createdAt?: string | Date }): LedgerTransaction {
  return {
    ...tx,
    createdAt:
      typeof tx.createdAt === 'string'
        ? tx.createdAt
        : new Date(tx.createdAt as Date).toISOString(),
  };
}

@Injectable()
export class TransactionEffects {
  private readonly actions$ = inject(Actions);
  private readonly transactionApi = inject(TransactionApiService);

  loadTransactions$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TransactionActions.loadTransactions),
      exhaustMap(() =>
        this.transactionApi.list().pipe(
          map((transactions) =>
            TransactionActions.loadTransactionsSuccess({
              transactions: transactions.map(mapTransaction),
            }),
          ),
          catchError((err) =>
            of(
              TransactionActions.loadTransactionsFailure({
                error: err.error?.message ?? 'Failed to load transactions',
              }),
            ),
          ),
        ),
      ),
    ),
  );
}
