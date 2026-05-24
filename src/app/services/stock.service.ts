import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, interval, BehaviorSubject } from 'rxjs';
import { map, catchError, switchMap, distinctUntilChanged } from 'rxjs/operators';

/**
 * Serviço para obter dados de cotações de ações
 * 
 * Utiliza a API Finnhub para obter cotações em tempo real
 */
@Injectable({
  providedIn: 'root'
})
export class StockService {
  // Chave de API Finnhub
  private readonly API_KEY = 'd89dfuhr01qla01n4idgd89dfuhr01qla01n4ie0';
  
  // URL base para a API Finnhub
  private readonly API_URL = 'https://finnhub.io/api/v1/quote';
  
  // Intervalo de atualização em ms (30 segundos)
  private readonly UPDATE_INTERVAL = 30000;
  
  // Subject para controlar atualização periódica
  private updateTrigger$ = new BehaviorSubject<void>(undefined);
  
  // Cache dos preços
  private priceCache: { [key: string]: number } = {};

  constructor(private http: HttpClient) { }

  /**
   * Obtém a cotação atual de uma ação da API Finnhub
   * 
   * @param ticker - O símbolo da ação (ex: MSFT, TSLA)
   * @returns Observable com o valor da cotação
   */
  getStockPrice(ticker: string): Observable<number> {
    // Tenta obter do cache primeiro
    if (this.priceCache[ticker]) {
      return of(this.priceCache[ticker]);
    }

    // Faz a chamada à API Finnhub
    const params = {
      symbol: ticker,
      token: this.API_KEY
    };

    return this.http.get<any>(this.API_URL, { params }).pipe(
      map(response => {
        // Finnhub retorna { c: current price, h: high, l: low, o: open, pc: previousClose, t: timestamp }
        if (response && response.c !== undefined && response.c !== null) {
          const price = parseFloat(response.c);
          // Guarda no cache
          this.priceCache[ticker] = price;
          return price;
        }
        throw new Error(`Não foi possível obter a cotação para ${ticker}`);
      }),
      catchError((error) => {
        console.error(`Erro ao obter cotação de ${ticker}:`, error);
        // Se a API falhar, tenta retornar do cache
        if (this.priceCache[ticker]) {
          return of(this.priceCache[ticker]);
        }
        throw error;
      })
    );
  }

  /**
   * Obtém as cotações para múltiplas ações em paralelo
   * 
   * @param tickers - Array de símbolos de ações
   * @returns Observable que retorna um objeto com ticker -> preço
   */
  getMultipleStockPrices(tickers: string[]): Observable<{ [key: string]: number }> {
    // Cria um observable para cada ticker
    const priceObservables = tickers.map(ticker =>
      this.getStockPrice(ticker).pipe(
        map(price => ({ [ticker]: price })),
        catchError(() => of({ [ticker]: 0 })) // Retorna 0 se falhar
      )
    );

    // Combina todos os observables
    return new Observable(observer => {
      const results: { [key: string]: number } = {};
      let completed = 0;

      if (priceObservables.length === 0) {
        observer.next(results);
        observer.complete();
        return;
      }

      priceObservables.forEach(obs => {
        obs.subscribe({
          next: (value) => {
            Object.assign(results, value);
            completed++;
            if (completed === priceObservables.length) {
              observer.next(results);
              observer.complete();
            }
          },
          error: (err) => observer.error(err)
        });
      });
    });
  }

  /**
   * Limpa o cache de preços para forçar nova busca na API
   */
  clearCache(): void {
    this.priceCache = {};
    console.log('Cache de preços de ações limpo');
  }

  /**
   * Obtém o cache atual (para debug)
   */
  getCache(): { [key: string]: number } {
    return { ...this.priceCache };
  }
}
