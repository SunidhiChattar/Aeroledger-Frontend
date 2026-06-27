import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { PortfolioSummary, Wallet } from '../models/auth.models';

@Injectable({ providedIn: 'root' })
export class WalletApiService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/wallets`;

  list(): Observable<Wallet[]> {
    return this.http.get<Wallet[]>(this.base);
  }

  portfolio(): Observable<PortfolioSummary> {
    return this.http.get<PortfolioSummary>(`${this.base}/portfolio`);
  }

  create(currency: string): Observable<Wallet> {
    return this.http.post<Wallet>(this.base, { currency });
  }
}
