import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { interval, Subscription } from 'rxjs';
import { CryptoService } from '../../services/crypto.service';
import { Crypto, CryptoRow, CryptoPortfolioSummary } from '../../models/crypto';

/**
 * Componente principal para monitorização de carteira de criptomoedas
 * 
 * Este componente:
 * 1. Carrega os dados da carteira a partir do ficheiro JSON
 * 2. Obtém as cotações atuais através do serviço CryptoService (com atualização periódica)
 * 3. Calcula todos os valores necessários (totais, variações, etc.)
 * 4. Apresenta os dados numa tabela formatada
 */
@Component({
  selector: 'app-crypto',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './crypto.component.html',
  styleUrls: ['./crypto.component.css']
})
export class CryptoComponent implements OnInit, OnDestroy {
  // Dados da carteira original (carregados do JSON)
  cryptos: Crypto[] = [];
  
  // Dados processados com cálculos (para exibição na tabela)
  cryptosWithCalculations: CryptoRow[] = [];
  
  // Resumo da carteira (totais)
  summary: CryptoPortfolioSummary = {
    totalAquisicao: 0,
    valorAtualTotal: 0,
    variacaoTotal: 0,
    numeroCryptos: 0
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
    private cryptoService: CryptoService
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
   * Carrega a carteira do arquivo JSON e obtém as cotações atuais
   */
  private loadPortfolio(): void {
    this.isLoading = true;
    this.error = null;

    // Limpar cache para garantir dados frescos
    this.cryptoService.clearCache();

    // 1. Carregar dados do JSON
    this.http.get<Crypto[]>('assets/carteira-cripto.json').subscribe({
      next: (data) => {
        this.cryptos = data;
        
        // 2. Obter cotações para todas as criptomoedas
        const symbols = data.map(crypto => crypto.symbol);
        this.cryptoService.getMultipleCryptoPrices(symbols).subscribe({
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
   * Atualiza os preços das criptomoedas (chamado periodicamente)
   */
  private refreshPrices(): void {
    if (this.cryptos.length === 0) {
      return;
    }

    const symbols = this.cryptos.map(crypto => crypto.symbol);
    this.cryptoService.getMultipleCryptoPrices(symbols).subscribe({
      next: (prices) => {
        console.log('Preços atualizados:', prices);
        // Atualizar dados com os novos preços
        this.processPortfolioData(this.cryptos, prices);
        this.lastUpdate = new Date();
        this.error = null; // Limpar erros anteriores
      },
      error: (err) => {
        console.error('Erro ao atualizar cotações:', err);
        // Manter os dados existentes se houver erro
        this.error = `⚠️ Erro ao atualizar: ${err.message}`;
      }
    });
  }

  /**
   * Processa os dados da carteira e calcula todos os valores
   * 
   * @param cryptos - Array de criptomoedas da carteira
   * @param prices - Objeto com symbol -> preço atual
   */
  private processPortfolioData(cryptos: Crypto[], prices: { [key: string]: number }): void {
    // Calcular dados para cada criptomoeda
    this.cryptosWithCalculations = cryptos.map(crypto => {
      const cotacaoAtual = prices[crypto.symbol] || crypto.precoCompra;
      
      // Cálculos por criptomoeda
      const total = crypto.quantidade * crypto.precoCompra;
      const valor = crypto.quantidade * cotacaoAtual;
      const variacao = ((cotacaoAtual - crypto.precoCompra) / crypto.precoCompra) * 100;

      return {
        ...crypto,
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
    const totalAquisicao = this.cryptosWithCalculations.reduce((sum, crypto) => sum + crypto.total, 0);
    const valorAtualTotal = this.cryptosWithCalculations.reduce((sum, crypto) => sum + crypto.valor, 0);
    const variacaoTotal = totalAquisicao > 0 ? ((valorAtualTotal - totalAquisicao) / totalAquisicao) * 100 : 0;

    this.summary = {
      totalAquisicao,
      valorAtualTotal,
      variacaoTotal,
      numeroCryptos: this.cryptosWithCalculations.length
    };
  }

  /**
   * Formata um valor em moeda
   */
  formatCurrency(value: number): string {
    return new Intl.NumberFormat('pt-PT', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(value);
  }

  /**
   * Formata um percentagem
   */
  formatPercentage(value: number): string {
    const sign = value > 0 ? '+' : '';
    return sign + value.toFixed(2) + ' %';
  }

  /**
   * Retorna a classe CSS apropriada baseada na variação
   */
  getVariacaoClass(variacao: number): string {
    if (variacao > 0) return 'positive';
    if (variacao < 0) return 'negative';
    return 'neutral';
  }
}
