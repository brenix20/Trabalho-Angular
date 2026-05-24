# Stock Portfolio - Monitor de Carteira de Ações 📊

Uma aplicação Angular completa para monitorizar uma carteira de ações, similar a plataformas como eToro ou Degiro.

## Descrição

Esta aplicação apresenta:

- **Tabela de Ações**: Visualização completa da carteira com todos os detalhes
- **Cálculos Automáticos**: Valores totais, variações em percentagem, lucro/prejuízo
- **Cotações em Tempo Real**: Integração com API de cotações (mock por padrão)
- **Design Responsivo**: Layout bonito e funcional em todos os dispositivos
- **Cores Inteligentes**: Variações apresentadas em verde (lucro), vermelho (prejuízo), preto (neutro)

## Funcionalidades

### Tabela Principal
- **Ticker**: Símbolo da ação (MSFT, TSLA, etc.)
- **Empresa**: Nome completo da empresa
- **Data da Compra**: Formatada em DD/MM/YYYY
- **QT**: Quantidade de ações
- **PU**: Preço unitário de compra
- **Total**: Quantidade × Preço de Compra
- **Cotação do Dia**: Valor atual (obtido da API)
- **Valor Atual**: Quantidade × Cotação do Dia
- **Variação (%)**: Percentagem de ganho/perda

### Resumo da Carteira
- Número total de ações diferentes
- Investimento total realizado
- Valor atual da carteira
- Lucro/Prejuízo total em percentagem

## Estrutura do Projeto

```
stock-portfolio/
├── src/
│   ├── app/
│   │   ├── models/
│   │   │   └── stock.ts              # Interfaces (Stock, StockRow, PortfolioSummary)
│   │   ├── services/
│   │   │   └── stock.service.ts      # Serviço de cotações (API REST)
│   │   ├── app.component.ts          # Componente principal (lógica)
│   │   ├── app.component.html        # Template HTML
│   │   └── app.component.css         # Estilos do componente
│   ├── assets/
│   │   └── carteira.json             # Dados de exemplo
│   ├── index.html                    # Página principal
│   ├── main.ts                       # Bootstrap da aplicação
│   └── styles.css                    # Estilos globais
├── angular.json                      # Configuração do Angular
├── tsconfig.json                     # Configuração do TypeScript
├── tsconfig.app.json                 # Configuração específica da app
├── package.json                      # Dependências do projeto
└── .gitignore                        # Ficheiros ignorados pelo Git
```

## Instalação

### Pré-requisitos
- Node.js (versão 18+)
- npm (versão 9+)

### Passos

1. **Navegar para a pasta do projeto**
   ```bash
   cd "Trabalho Angular"
   ```

2. **Instalar dependências**
   ```bash
   npm install
   ```

3. **Iniciar o servidor de desenvolvimento**
   ```bash
   npm start
   ```
   ou
   ```bash
   ng serve
   ```

4. **Abrir no navegador**
   - Aceda a `http://localhost:4200/`

## Uso

### Adicionar Novas Ações

Editar o ficheiro `src/assets/carteira.json`:

```json
{
  "ticker": "NOVO",
  "empresa": "Nova Empresa",
  "dataCompra": "2026-05-01",
  "quantidade": 10,
  "precoCompra": 100
}
```

### Usar uma API Real

1. Escolher uma API de cotações:
   - [Alpha Vantage](https://www.alphavantage.co/)
   - [Finnhub](https://finnhub.io/)
   - [Marketstack](https://marketstack.com/)

2. Obter uma chave de API

3. No ficheiro `src/app/services/stock.service.ts`:
   - Substituir `API_KEY` pela sua chave
   - Descomentar o código da versão com API real
   - Comentar o código dos dados mock

## Fórmulas de Cálculo

### Por Ação
- **Total de Aquisição** = Quantidade × Preço de Compra
- **Valor Atual** = Quantidade × Cotação do Dia
- **Variação (%)** = ((Cotação do Dia - Preço de Compra) / Preço de Compra) × 100

### Totais
- **Total Aquisição** = Σ (Total de Aquisição de cada ação)
- **Valor Atual Total** = Σ (Valor Atual de cada ação)
- **Variação Total (%)** = ((Valor Atual Total - Total Aquisição) / Total Aquisição) × 100

## Formatação

- **Moeda**: Sempre com 2 casas decimais e símbolo €
- **Percentagem**: Sempre com 2 casas decimais e símbolo %
- **Cores**:
  - 🟢 Verde: Variação positiva (lucro)
  - 🔴 Vermelho: Variação negativa (prejuízo)
  - ⚫ Preto: Variação neutra (0%)

## Tecnologias Utilizadas

- **Angular 17**: Framework principal
- **TypeScript**: Linguagem de programação
- **Bootstrap 5**: Framework CSS
- **HttpClient**: Para chamadas HTTP
- **RxJS**: Programação reativa

## Desenvolvimento Futuro

As seguintes funcionalidades podem ser adicionadas:

1. **Base de Dados**: Guardar a carteira numa base de dados (Firebase, MongoDB, etc.)
2. **Autenticação**: Sistema de login para múltiplos utilizadores
3. **Histórico**: Gráficos e análise histórica de cotações
4. **Notificações**: Alertas quando as cotações atingem certos valores
5. **Exportação**: Gerar relatórios em PDF ou Excel
6. **Testes Unitários**: Testes para serviços e componentes

## Troubleshooting

### Erro: "Cannot find module '@angular/...'
Solução: Execute `npm install`

### Erro: "Failed to fetch carteira.json"
Solução: Certifique-se que o ficheiro existe em `src/assets/carteira.json`

### Cotações não atualizam
Solução: 
- Se usar API real, verifique a chave de API
- Verifique a ligação à internet
- Veja a consola do navegador (F12) para erros

## Autor

Desenvolvido como trabalho para a disciplina de Programação Web II

## Licença

Este projeto é fornecido como material educacional.
