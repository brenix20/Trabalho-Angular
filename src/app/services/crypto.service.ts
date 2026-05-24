import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';

/**
 * Serviço para obter dados de cotações de criptomoedas
 * 
 * Utiliza a API Finnhub para obter cotações em tempo real
 */
@Injectable({
  providedIn: 'root'
})
export class CryptoService {
  // Chave de API Finnhub
  private readonly API_KEY = 'd89dfuhr01qla01n4idgd89dfuhr01qla01n4ie0';
  
  // URL base para a API Finnhub (quote endpoint funciona para cripto também)
  private readonly API_URL = 'https://finnhub.io/api/v1/quote';
  
  // Cache dos preços
  private priceCache: { [key: string]: number } = {};

  constructor(private http: HttpClient) { }

  /**
   * Obtém a cotação atual de uma criptomoeda da API Finnhub
   * 
   * @param symbol - O símbolo da criptomoeda (ex: BTCUSD, ETHUSD)
   * @returns Observable com o valor da cotação
   */
  getCryptoPrice(symbol: string): Observable<number> {
    // Faz a chamada à API Finnhub (sem cache para sempre ter dados frescos)
    const params = {
      symbol: symbol,
      token: this.API_KEY
    };

    return this.http.get<any>(this.API_URL, { params }).pipe(
      map(response => {
        // Finnhub retorna { c: current price, h: high, l: low, o: open, pc: previousClose, t: timestamp }
        console.log(`API Response for ${symbol}:`, response);
        
        if (response && response.c !== undefined && response.c !== null && response.c > 0) {
          const price = parseFloat(response.c);
          // Guarda no cache
          this.priceCache[symbol] = price;
          console.log(`✓ Preço obtido para ${symbol}: ${price}`);
          return price;
        }
        
        throw new Error(`Não foi possível obter a cotação para ${symbol}`);
      }),
      catchError((error) => {
        console.error(`✗ Erro ao obter cotação de ${symbol}:`, error);
        // Se a API falhar, tenta retornar do cache
        if (this.priceCache[symbol]) {
          console.log(`Usando preço em cache para ${symbol}: ${this.priceCache[symbol]}`);
          return of(this.priceCache[symbol]);
        }
        // Se não tiver cache, retorna um preço genérico para não quebrar
        console.warn(`Nenhum preço disponível para ${symbol}, usando valor padrão`);
        throw error;
      })
    );
  }

  /**
   * Obtém as cotações para múltiplas criptomoedas em paralelo
   * 
   * @param symbols - Array de símbolos de criptomoedas
   * @returns Observable que retorna um objeto com symbol -> preço
   */
  getMultipleCryptoPrices(symbols: string[]): Observable<{ [key: string]: number }> {
    // Cria um observable para cada symbol
    const priceObservables = symbols.map(symbol =>
      this.getCryptoPrice(symbol).pipe(
        map(price => ({ [symbol]: price })),
        catchError(() => of({ [symbol]: 0 })) // Retorna 0 se falhar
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
    console.log('Cache de preços limpo');
  }

  /**
   * Obtém o cache atual (para debug)
   */
  getCache(): { [key: string]: number } {
    return { ...this.priceCache };
  }
}
