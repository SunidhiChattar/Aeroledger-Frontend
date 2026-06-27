import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { LedgerTransaction } from '../../models/ledger.models';

export const TransactionActions = createActionGroup({
  source: 'Transactions',
  events: {
    'Load Transactions': emptyProps(),
    'Load Transactions Success': props<{ transactions: LedgerTransaction[] }>(),
    'Load Transactions Failure': props<{ error: string }>(),
    'Add Transaction': props<{ transaction: LedgerTransaction }>(),
    'Clear Transactions': emptyProps(),
  },
});
