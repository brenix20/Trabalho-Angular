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
export class CryptoService {
  private readonly API_KEY = 'd89dfuhr01qla01n4idgd89dfuhr01qla01n4ie0';
  private readonly API_URL = 'https://finnhub.io/api/v1/quote';

  private readonly fallbackPrices: Record<string, number> = {
    'BINANCE:BTCUSDT': 63000,
    'BINANCE:ETHUSDT': 3500,
    'BINANCE:BNBUSDT': 610,
    'BINANCE:ADAUSDT': 0.98,
    'BINANCE:XRPUSDT': 2.5
  };

  private priceCache: Record<string, number> = {};

  constructor(private http: HttpClient) {}

  getCryptoPrice(ticker: string): Observable<number> {
    const symbol = ticker.trim().toUpperCase();
    // Ensure proper BINANCE format
    const binanceSymbol = symbol.startsWith('BINANCE:') ? symbol : `BINANCE:${symbol}USDT`;

    if (this.priceCache[binanceSymbol]) {
      return of(this.priceCache[binanceSymbol]);
    }

    return this.http.get<FinnhubQuote>(this.API_URL, {
      params: { symbol: binanceSymbol, token: this.API_KEY }
    }).pipe(
      map((response) => {
        const price = Number(response?.c);

        if (!price || price <= 0) {
          return this.getFallbackPrice(binanceSymbol);
        }

        this.priceCache[binanceSymbol] = price;
        return price;
      }),
      catchError(() => of(this.getFallbackPrice(binanceSymbol)))
    );
  }

  getMultipleCryptoPrices(tickers: string[]): Observable<Record<string, number>> {
    const tickerMap = new Map<string, string>();
    const uniqueTickers = [
      ...new Set(
        tickers.map((ticker) => {
          const symbol = ticker.trim().toUpperCase();
          const binanceSymbol = symbol.startsWith('BINANCE:') ? symbol : `BINANCE:${symbol}USDT`;
          tickerMap.set(binanceSymbol, symbol);
          return binanceSymbol;
        })
      )
    ];

    if (!uniqueTickers.length) {
      return of({});
    }

    const requests = uniqueTickers.map((ticker) =>
      this.getCryptoPrice(ticker).pipe(map((price) => ({ ticker, price })))
    );

    return forkJoin(requests).pipe(
      map((items) => items.reduce((acc, item) => {
        const originalTicker = tickerMap.get(item.ticker) || item.ticker;
        return { ...acc, [originalTicker]: item.price };
      }, {} as Record<string, number>))
    );
  }

  clearCache(): void {
    this.priceCache = {};
  }

  private getFallbackPrice(ticker: string): number {
    const fallback = this.fallbackPrices[ticker as keyof typeof this.fallbackPrices] || 0;

    if (fallback > 0) {
      this.priceCache[ticker] = fallback;
    }

    return fallback;
  }
}
