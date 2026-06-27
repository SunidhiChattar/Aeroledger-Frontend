import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'cryptoFormat',
  standalone: true,
})
export class CryptoFormatPipe implements PipeTransform {
  transform(
    value: number | string | null | undefined,
    currency: string = 'BTC',
    minDecimals: number = 6,
    maxDecimals: number = 8,
  ): string {
    if (value === null || value === undefined || value === '') {
      return `0.${'0'.repeat(minDecimals)} ${currency.toUpperCase()}`;
    }

    const numeric = typeof value === 'string' ? parseFloat(value) : value;

    if (Number.isNaN(numeric)) {
      return `0.${'0'.repeat(minDecimals)} ${currency.toUpperCase()}`;
    }

    const clampedMin = Math.min(Math.max(minDecimals, 6), 8);
    const clampedMax = Math.min(Math.max(maxDecimals, 6), 8);
    const resolvedMax = Math.max(clampedMin, clampedMax);

    const formatted = new Intl.NumberFormat('en-US', {
      minimumFractionDigits: clampedMin,
      maximumFractionDigits: resolvedMax,
      useGrouping: true,
    }).format(numeric);

    return `${formatted} ${currency.toUpperCase()}`;
  }
}
