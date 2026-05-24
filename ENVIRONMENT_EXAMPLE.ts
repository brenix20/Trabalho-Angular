/**
 * EXEMPLO: Ficheiro de variáveis de ambiente
 * 
 * Para usar este ficheiro em produção:
 * 
 * 1. Renomear para "environment.ts" e "environment.prod.ts"
 * 2. Adicionar ao arquivo "angular.json" na seção fileReplacements
 * 3. Importar no seu serviço: import { environment } from '../environments/environment'
 * 4. Usar: this.API_KEY = environment.apiKey
 */

// environment.ts (Desenvolvimento)
export const environment = {
  production: false,
  apiKey: 'YOUR_DEVELOPMENT_API_KEY',
  apiUrl: 'https://www.alphavantage.co/query',
  useRealApi: false, // Usar dados mock se false
  mockData: true
};

// environment.prod.ts (Produção)
export const environment = {
  production: true,
  apiKey: 'YOUR_PRODUCTION_API_KEY',
  apiUrl: 'https://www.alphavantage.co/query',
  useRealApi: true,
  mockData: false
};

/**
 * Exemplo de como usar em stock.service.ts:
 * 
 * import { environment } from '../../environments/environment';
 * 
 * @Injectable({
 *   providedIn: 'root'
 * })
 * export class StockService {
 *   private readonly API_KEY = environment.apiKey;
 *   private readonly API_URL = environment.apiUrl;
 * 
 *   getStockPrice(ticker: string): Observable<number> {
 *     if (!environment.useRealApi) {
 *       // Usar dados mock
 *       return this.getMockPrice(ticker);
 *     }
 *     
 *     // Usar API real
 *     const params = {
 *       function: 'GLOBAL_QUOTE',
 *       symbol: ticker,
 *       apikey: this.API_KEY
 *     };
 *     
 *     return this.http.get<any>(this.API_URL, { params }).pipe(
 *       map(response => {
 *         const price = parseFloat(response['Global Quote']['05. price']);
 *         return isNaN(price) ? 0 : price;
 *       }),
 *       catchError(() => this.getMockPrice(ticker))
 *     );
 *   }
 * 
 *   private getMockPrice(ticker: string): Observable<number> {
 *     const mockPrices: { [key: string]: number } = {
 *       'MSFT': 330,
 *       'TSLA': 224,
 *       'AAPL': 190,
 *       'GOOGL': 140,
 *       'AMZN': 175
 *     };
 *     return of(mockPrices[ticker] || 0);
 *   }
 * }
 */
