import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { interval, Subscription } from 'rxjs';
import { StockService } from './services/stock.service';
import { CryptoComponent } from './components/crypto/crypto.component';
import { Stock, StockRow, PortfolioSummary } from './models/stock';

/**
 * Componente principal da aplicação de monitorização de carteiras
 * 
 * Esta aplicação permite monitorar:
 * 1. Carteira de ações
 * 2. Carteira de criptomoedas
 */
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, CryptoComponent],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements OnInit, OnDestroy {
  // Página atual (stocks ou crypto)
  currentPage: 'stocks' | 'crypto' = 'stocks';

  // Dados da carteira original (carregados do JSON)
  stocks: Stock[] = [];
  
  // Dados processados com cálculos (para exibição na tabela)
  stocksWithCalculations: StockRow[] = [];
  
  // Resumo da carteira (totais)
  summary: PortfolioSummary = {
    totalAquisicao: 0,
    valorAtualTotal: 0,
    variacaoTotal: 0,
    numeroAcoes: 0
  };

  // Estados da aplicação
  isLoading = true;
  error: string | null = null;
  lastUpdate: Date | null = null;

  // Subscrição para atualização periódica
  private updateSubscription: Subscription | null = null;

  // Intervalo de atualização em ms (30 segundos)
  private readonly UPDATE_INTERVAL = 30000;

  constructor(
    private http: HttpClient,
    private stockService: StockService
  ) {}

  ngOnInit(): void {
    this.loadPortfolio();
    
    // Inicia atualização periódica a cada 30 segundos
    this.updateSubscription = interval(this.UPDATE_INTERVAL).subscribe(() => {
      this.refreshPrices();
    });
  }

  ngOnDestroy(): void {
    // Limpa a subscrição ao destruir o componente
    if (this.updateSubscription) {
      this.updateSubscription.unsubscribe();
    }
  }

  /**
   * Alterna entre página de ações e criptomoedas
   */
  switchPage(page: 'stocks' | 'crypto'): void {
    this.currentPage = page;
  }

  /**
   * Carrega a carteira do arquivo JSON e obtém as cotações atuais
   */
  private loadPortfolio(): void {
    this.isLoading = true;
    this.error = null;

    // Limpar cache para garantir dados frescos
    this.stockService.clearCache();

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
            this.lastUpdate = new Date();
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
   * Atualiza os preços das ações (chamado periodicamente)
   */
  private refreshPrices(): void {
    if (this.stocks.length === 0) {
      return;
    }

    const tickers = this.stocks.map(stock => stock.ticker);
    this.stockService.getMultipleStockPrices(tickers).subscribe({
      next: (prices) => {
        // Atualizar dados com os novos preços
        this.processPortfolioData(this.stocks, prices);
        this.lastUpdate = new Date();
      },
      error: (err) => {
        console.error('Erro ao atualizar cotações:', err);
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
      const total = stock.quantidade * stock.precoCompra;
      const valor = stock.quantidade * cotacaoAtual;
      const variacao = ((cotacaoAtual - stock.precoCompra) / stock.precoCompra) * 100;

      return {
        ...stock,
        cotacaoAtual,
        total,
        valor,
        variacao
      };
    });

    // Calcular totais gerais
    this.calculateSummary();
  }

  /**
   * Calcula o resumo/totais da carteira
   */
  private calculateSummary(): void {
    const totalAquisicao = this.stocksWithCalculations.reduce((sum, stock) => sum + stock.total, 0);
    const valorAtualTotal = this.stocksWithCalculations.reduce((sum, stock) => sum + stock.valor, 0);
    const variacaoTotal = totalAquisicao > 0 
      ? ((valorAtualTotal - totalAquisicao) / totalAquisicao) * 100
      : 0;

    this.summary = {
      totalAquisicao,
      valorAtualTotal,
      variacaoTotal,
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
      return 'text-positive';
    } else if (variacao < 0) {
      return 'text-negative';
    } else {
      return 'text-neutral';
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
}
