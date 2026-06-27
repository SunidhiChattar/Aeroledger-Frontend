import { Injectable } from '@angular/core';
import { Observable, Subject, interval } from 'rxjs';
import {
  debounceTime,
  distinctUntilChanged,
  map,
  shareReplay,
  startWith,
  switchMap,
} from 'rxjs/operators';
import { MarketTicker } from '../models/ledger.models';

const TICKER_SYMBOLS = ['BTC', 'ETH', 'AERO'] as const;

@Injectable({ providedIn: 'root' })
export class MarketTickerService {
  private readonly refreshTrigger$ = new Subject<void>();

  /**
   * High-frequency pricing stream filtered with debounceTime(100) and
   * distinctUntilChanged() to prevent UI stuttering from redundant ticks.
   */
  readonly tickerStream$: Observable<MarketTicker[]> = this.refreshTrigger$.pipe(
    startWith(undefined),
    switchMap(() =>
      interval(50).pipe(
        map(() => this.generateTickers()),
      ),
    ),
    debounceTime(100),
    distinctUntilChanged((prev, curr) =>
      prev.length === curr.length &&
      prev.every((p, i) => p.symbol === curr[i].symbol && p.price === curr[i].price),
    ),
    shareReplay({ bufferSize: 1, refCount: true }),
  );

  refresh(): void {
    this.refreshTrigger$.next();
  }

  private generateTickers(): MarketTicker[] {
    const now = Date.now();
    return TICKER_SYMBOLS.map((symbol) => ({
      symbol,
      price: this.simulatePrice(symbol),
      currency: 'USD',
      timestamp: now,
    }));
  }

  private simulatePrice(symbol: string): number {
    const base: Record<string, number> = { BTC: 67250, ETH: 3450, AERO: 1.42 };
    const jitter = (Math.random() - 0.5) * 0.002 * (base[symbol] ?? 1);
    return parseFloat(((base[symbol] ?? 1) + jitter).toFixed(6));
  }
}
