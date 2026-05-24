export interface Stock {
  ticker: string;
  empresa: string;
  dataCompra: string;
  quantidade: number;
  precoCompra: number;
}

export interface StockRow extends Stock {
  totalCompra: number;
  cotacaoAtual: number;
  valorAtual: number;
  variacaoPercentual: number;
  lucroPrejuizo: number;
}

export interface PortfolioSummary {
  totalInvestido: number;
  valorAtual: number;
  lucroPrejuizo: number;
  variacaoPercentual: number;
  numeroAcoes: number;
}
