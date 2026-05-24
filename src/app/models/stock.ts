/**
 * Interface que representa uma ação na carteira
 */
export interface Stock {
  ticker: string;        // Símbolo da ação (ex: MSFT)
  empresa: string;       // Nome da empresa (ex: Microsoft)
  dataCompra: string;    // Data da compra (formato: YYYY-MM-DD)
  quantidade: number;    // Quantidade de ações compradas
  precoCompra: number;   // Preço unitário de compra

  // Propriedades calculadas (adicionadas no serviço)
  cotacaoAtual?: number; // Cotação atual (obtida da API)
}

/**
 * Interface para representar uma linha da tabela com cálculos
 */
export interface StockRow extends Stock {
  total: number;              // quantidade * precoCompra
  valor: number;              // quantidade * cotacaoAtual
  variacao: number;           // ((cotacaoAtual - precoCompra) / precoCompra) * 100
  cotacaoAtual: number;       // Sempre presente para cálculos
}

/**
 * Interface para representar os totais finais
 */
export interface PortfolioSummary {
  totalAquisicao: number;     // Soma de todos os totais
  valorAtualTotal: number;    // Soma de todos os valores atuais
  variacaoTotal: number;      // ((valorAtualTotal - totalAquisicao) / totalAquisicao) * 100
  numeroAcoes: number;        // Número de ações diferentes
}
