/**
 * Interface que representa uma criptomoeda na carteira
 */
export interface Crypto {
  symbol: string;        // Símbolo da criptomoeda (ex: BTCUSD)
  nome: string;          // Nome da criptomoeda (ex: Bitcoin)
  dataCompra: string;    // Data da compra (formato: DD/MM/YYYY)
  quantidade: number;    // Quantidade de criptomoedas compradas
  precoCompra: number;   // Preço unitário de compra

  // Propriedades calculadas (adicionadas no serviço)
  cotacaoAtual?: number; // Cotação atual (obtida da API)
}

/**
 * Interface para representar uma linha da tabela com cálculos
 */
export interface CryptoRow extends Crypto {
  total: number;              // quantidade * precoCompra
  valor: number;              // quantidade * cotacaoAtual
  variacao: number;           // ((cotacaoAtual - precoCompra) / precoCompra) * 100
  cotacaoAtual: number;       // Sempre presente para cálculos
}

/**
 * Interface para representar os totais finais
 */
export interface CryptoPortfolioSummary {
  totalAquisicao: number;     // Soma de todos os totais
  valorAtualTotal: number;    // Soma de todos os valores atuais
  variacaoTotal: number;      // Variação total em percentagem
  numeroCryptos: number;      // Número de criptomoedas diferentes
}
