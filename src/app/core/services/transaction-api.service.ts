import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { LedgerTransaction } from '../models/ledger.models';

export interface CreateTransactionRequest {
  senderWalletId: string;
  receiverWalletId: string;
  amount: string;
  currency: string;
}

@Injectable({ providedIn: 'root' })
export class TransactionApiService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/transactions`;

  list(): Observable<LedgerTransaction[]> {
    return this.http.get<LedgerTransaction[]>(this.base);
  }

  create(payload: CreateTransactionRequest): Observable<LedgerTransaction> {
    return this.http.post<LedgerTransaction>(this.base, payload);
  }
}
