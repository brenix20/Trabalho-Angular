import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { CryptoService } from '../../services/crypto.service';
import { Stock, StockRow, PortfolioSummary } from '../../models/stock';
import { ChartComponent } from '../chart/chart.component';

@Component({
  selector: 'app-crypto',
  standalone: true,
  imports: [CommonModule, ChartComponent],
  providers: [],
  templateUrl: './crypto.component.html',
  styleUrls: ['./crypto.component.css']
})
export class CryptoComponent implements OnInit {
  cryptos: Stock[] = [];
  cryptosWithCalculations: StockRow[] = [];
  
  summary: PortfolioSummary = {
    totalInvestido: 0,
    valorAtual: 0,
    lucroPrejuizo: 0,
    variacaoPercentual: 0,
    numeroAcoes: 0
  };

  isLoading = true;
  error: string | null = null;
  bestCrypto: StockRow | null = null;
  totalProfit = 0;
  lastUpdate: Date | null = null;
  visibleCharts: Record<string, boolean> = {};

  constructor(
    private http: HttpClient,
    private cryptoService: CryptoService
  ) {}

  ngOnInit(): void {
    this.loadPortfolio();
  }

  switchPage(page: 'stocks' | 'crypto'): void {
    // Implement if needed
  }

  refreshNow(): void {
    this.loadPortfolio();
  }

  toggleChart(ticker: string): void {
    this.visibleCharts[ticker] = !this.visibleCharts[ticker];
  }

  private loadPortfolio(): void {
    this.isLoading = true;
    this.error = null;

    this.http.get<Stock[]>('assets/carteira-cripto.json').subscribe({
      next: (data) => {
        this.cryptos = data;
        
        const tickers = data.map(crypto => crypto.ticker);
        this.cryptoService.getMultipleCryptoPrices(tickers).subscribe({
          next: (prices) => {
            this.processPortfolioData(data, prices);
            this.isLoading = false;
          },
          error: (err) => {
            this.error = 'Erro ao obter cotações: ' + err.message;
            console.error('Erro:', err);
            this.isLoading = false;
          }
        });
      },
      error: (err) => {
        this.error = 'Erro ao carregar carteira: ' + err.message;
        console.error('Erro:', err);
        this.isLoading = false;
      }
    });
  }

  private processPortfolioData(stocks: Stock[], prices: { [key: string]: number }): void {
    this.cryptosWithCalculations = stocks.map(stock => {
      const cotacaoAtual = prices[stock.ticker] || stock.precoCompra;
      
      const totalCompra = stock.quantidade * stock.precoCompra;
      const valorAtual = stock.quantidade * cotacaoAtual;
      const variacaoPercentual = ((cotacaoAtual - stock.precoCompra) / stock.precoCompra) * 100;
      const lucroPrejuizo = valorAtual - totalCompra;

      return {
        ...stock,
        cotacaoAtual,
        totalCompra,
        valorAtual,
        variacaoPercentual,
        lucroPrejuizo
      } as StockRow;
    });

    this.calculateSummary();
  }

  private calculateSummary(): void {
    const totalInvestido = this.cryptosWithCalculations.reduce((sum, crypto) => sum + crypto.totalCompra, 0);
    const valorAtual = this.cryptosWithCalculations.reduce((sum, crypto) => sum + crypto.valorAtual, 0);
    const lucroPrejuizo = valorAtual - totalInvestido;
    const variacaoPercentual = totalInvestido > 0 
      ? ((valorAtual - totalInvestido) / totalInvestido) * 100
      : 0;

    this.totalProfit = lucroPrejuizo;
    this.lastUpdate = new Date();
    
    this.bestCrypto = this.cryptosWithCalculations.reduce((best, crypto) => 
      (!best || crypto.variacaoPercentual > best.variacaoPercentual) ? crypto : best
    , null as StockRow | null);

    this.summary = {
      totalInvestido,
      valorAtual,
      lucroPrejuizo,
      variacaoPercentual,
      numeroAcoes: this.cryptosWithCalculations.length
    };
  }

  getVariacaoClass(variacao: number): string {
    if (variacao > 0) {
      return 'positive';
    } else if (variacao < 0) {
      return 'negative';
    } else {
      return 'neutral';
    }
  }

  formatCurrency(value: number): string {
    return value.toFixed(2) + ' €';
  }

  formatPercentage(value: number): string {
    return value.toFixed(2) + ' %';
  }

  formatDate(dateString: string): string {
    const [year, month, day] = dateString.split('-');
    return `${day}/${month}/${year}`;
  }
}
