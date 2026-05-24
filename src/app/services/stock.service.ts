import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, forkJoin, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

interface FinnhubQuote {
  c: number;
  h: number;
  l: number;
  o: number;
  pc: number;
  t: number;
}

@Injectable({ providedIn: 'root' })
export class StockService {
  private readonly API_KEY = 'd89dfuhr01qla01n4idgd89dfuhr01qla01n4ie0';
  private readonly API_URL = 'https://finnhub.io/api/v1/quote';

  private readonly fallbackPrices: Record<string, number> = {
    MSFT: 330,
    TSLA: 224,
    AAPL: 186,
    GOOGL: 138,
    AMZN: 171,
    NVDA: 910
  };

  private priceCache: Record<string, number> = {};

  constructor(private http: HttpClient) {}

  getStockPrice(ticker: string): Observable<number> {
    const symbol = ticker.trim().toUpperCase();

    if (this.priceCache[symbol]) {
      return of(this.priceCache[symbol]);
    }

    return this.http.get<FinnhubQuote>(this.API_URL, {
      params: { symbol, token: this.API_KEY }
    }).pipe(
      map((response) => {
        const price = Number(response?.c);

        if (!price || price <= 0) {
          return this.getFallbackPrice(symbol);
        }

        this.priceCache[symbol] = price;
        return price;
      }),
      catchError(() => of(this.getFallbackPrice(symbol)))
    );
  }

  getMultipleStockPrices(tickers: string[]): Observable<Record<string, number>> {
    const uniqueTickers = [...new Set(tickers.map((ticker) => ticker.trim().toUpperCase()))];

    if (!uniqueTickers.length) {
      return of({});
    }

    const requests = uniqueTickers.map((ticker) =>
      this.getStockPrice(ticker).pipe(map((price) => ({ ticker, price })))
    );

    return forkJoin(requests).pipe(
      map((items) => items.reduce((acc, item) => ({ ...acc, [item.ticker]: item.price }), {} as Record<string, number>))
    );
  }

  clearCache(): void {
    this.priceCache = {};
  }

  private getFallbackPrice(ticker: string): number {
    const fallback = this.fallbackPrices[ticker] || 0;

    if (fallback > 0) {
      this.priceCache[ticker] = fallback;
    }

    return fallback;
  }
}
