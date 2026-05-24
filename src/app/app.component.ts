import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { StockService } from './services/stock.service';
import { Stock, StockRow, PortfolioSummary } from './models/stock';
import { CryptoComponent } from './components/crypto/crypto.component';
import { ChartComponent } from './components/chart/chart.component';

/**
 * Componente principal da aplicação de monitorização de carteira de ações
 * 
 * Este componente:
 * 1. Carrega os dados da carteira a partir do ficheiro JSON
 * 2. Obtém as cotações atuais através do serviço StockService
 * 3. Calcula todos os valores necessários (totais, variações, etc.)
 * 4. Apresenta os dados numa tabela formatada
 */
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, CryptoComponent, ChartComponent],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements OnInit {
  // Dados da carteira original (carregados do JSON)
  stocks: Stock[] = [];
  
  // Dados processados com cálculos (para exibição na tabela)
  stocksWithCalculations: StockRow[] = [];
  
  // Resumo da carteira (totais)
  summary: PortfolioSummary = {
    totalInvestido: 0,
    valorAtual: 0,
    lucroPrejuizo: 0,
    variacaoPercentual: 0,
    numeroAcoes: 0
  };

  // Estados da aplicação
  isLoading = true;
  error: string | null = null;
  currentPage: 'stocks' | 'crypto' = 'stocks';
  bestStock: StockRow | null = null;
  totalProfit = 0;
  lastUpdate: Date | null = null;
  visibleCharts: Record<string, boolean> = {};

  constructor(
    private http: HttpClient,
    private stockService: StockService
  ) {}

  ngOnInit(): void {
    this.loadPortfolio();
  }

  /**
   * Muda a página visível (stocks ou crypto)
   * 
   * @param page - Página a exibir
   */
  switchPage(page: 'stocks' | 'crypto'): void {
    this.currentPage = page;
  }

  /**
   * Atualiza as cotações manualmente
   */
  refreshNow(): void {
    this.loadPortfolio();
  }

  /**
   * Carrega a carteira do arquivo JSON e obtém as cotações atuais
   */
  private loadPortfolio(): void {
    this.isLoading = true;
    this.error = null;

    // 1. Carregar dados do JSON
    this.http.get<Stock[]>('assets/carteira.json').subscribe({
      next: (data) => {
        this.stocks = data;
        
        // 2. Obter cotações para todas as ações
        const tickers = data.map(stock => stock.ticker);
        this.stockService.getMultipleStockPrices(tickers).subscribe({
          next: (prices) => {
            // 3. Processar dados com cálculos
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

  /**
   * Processa os dados da carteira e calcula todos os valores
   * 
   * @param stocks - Array de ações da carteira
   * @param prices - Objeto com ticker -> preço atual
   */
  private processPortfolioData(stocks: Stock[], prices: { [key: string]: number }): void {
    // Calcular dados para cada ação
    this.stocksWithCalculations = stocks.map(stock => {
      const cotacaoAtual = prices[stock.ticker] || stock.precoCompra;
      
      // Cálculos por ação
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

    // Calcular totais gerais
    this.calculateSummary();
  }

  /**
   * Calcula o resumo/totais da carteira
   */
  private calculateSummary(): void {
    const totalInvestido = this.stocksWithCalculations.reduce((sum, stock) => sum + stock.totalCompra, 0);
    const valorAtual = this.stocksWithCalculations.reduce((sum, stock) => sum + stock.valorAtual, 0);
    const lucroPrejuizo = valorAtual - totalInvestido;
    const variacaoPercentual = totalInvestido > 0 
      ? ((valorAtual - totalInvestido) / totalInvestido) * 100
      : 0;

    this.totalProfit = lucroPrejuizo;
    this.lastUpdate = new Date();
    
    // Determinar melhor desempenho
    this.bestStock = this.stocksWithCalculations.reduce((best, stock) => 
      (!best || stock.variacaoPercentual > best.variacaoPercentual) ? stock : best
    , null as StockRow | null);

    this.summary = {
      totalInvestido,
      valorAtual,
      lucroPrejuizo,
      variacaoPercentual,
      numeroAcoes: this.stocksWithCalculations.length
    };
  }

  /**
   * Determina a classe CSS para colorir a variação
   * Verde se positiva, vermelho se negativa, preto se neutra
   * 
   * @param variacao - Valor da variação em percentagem
   * @returns Nome da classe CSS
   */
  getVariacaoClass(variacao: number): string {
    if (variacao > 0) {
      return 'positive';
    } else if (variacao < 0) {
      return 'negative';
    } else {
      return 'neutral';
    }
  }

  /**
   * Formata um número como moeda (€)
   * 
   * @param value - Valor a formatar
   * @returns String formatada com 2 casas decimais
   */
  formatCurrency(value: number): string {
    return value.toFixed(2) + ' €';
  }

  /**
   * Formata uma percentagem com 2 casas decimais
   * 
   * @param value - Valor da percentagem
   * @returns String formatada com símbolo %
   */
  formatPercentage(value: number): string {
    return value.toFixed(2) + ' %';
  }

  /**
   * Formata uma data do formato YYYY-MM-DD para DD/MM/YYYY
   * 
   * @param dateString - Data em formato YYYY-MM-DD
   * @returns Data formatada em DD/MM/YYYY
   */
  formatDate(dateString: string): string {
    const [year, month, day] = dateString.split('-');
    return `${day}/${month}/${year}`;
  }

  toggleChart(ticker: string): void {
    this.visibleCharts[ticker] = !this.visibleCharts[ticker];
  }
}
