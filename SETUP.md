# 📋 Guia de Execução - Stock Portfolio

## Localização dos Ficheiros

Todos os ficheiros estão organizados conforme abaixo:

```
Trabalho Angular/
│
├── 📄 package.json              ← Dependências do projeto
├── 📄 angular.json              ← Configuração do Angular
├── 📄 tsconfig.json             ← Configuração do TypeScript
├── 📄 tsconfig.app.json         ← Configuração TypeScript da app
├── 📄 README.md                 ← Documentação do projeto
├── 📄 .gitignore                ← Ficheiros ignorados pelo Git
│
├── 📁 node_modules/             ← Dependências (após npm install)
├── 📁 dist/                     ← Build compilado (após ng build)
│
└── 📁 src/                      ← Código-fonte
    │
    ├── 📄 index.html            ← Página HTML principal
    ├── 📄 main.ts               ← Bootstrap da aplicação
    ├── 📄 styles.css            ← Estilos globais
    │
    └── 📁 app/                  ← Aplicação Angular
        │
        ├── 📄 app.component.ts  ← Componente principal (LÓGICA)
        ├── 📄 app.component.html ← Template HTML (UI)
        ├── 📄 app.component.css  ← Estilos do componente
        │
        ├── 📁 models/           ← Modelos e Interfaces
        │   └── 📄 stock.ts      ← Interfaces (Stock, StockRow, PortfolioSummary)
        │
        ├── 📁 services/         ← Serviços
        │   └── 📄 stock.service.ts ← Serviço de cotações (API REST)
        │
        └── 📁 assets/           ← Ficheiros estáticos
            └── 📄 carteira.json ← Dados de exemplo
```

## Instruções de Execução

### 1️⃣ Abrir a Pasta do Projeto

```bash
cd /Users/brenix/Documents/IPCA\ DISCIPLINAS\ /2o_Semestre/Programação\ Web\ II/Trabalho\ Angular
```

ou abra a pasta diretamente no VS Code

### 2️⃣ Instalar Dependências

```bash
npm install
```

⏳ Isto vai descarregar todas as dependências (~200-300 MB)
Tempo estimado: 3-5 minutos

### 3️⃣ Executar a Aplicação

```bash
npm start
```

ou

```bash
ng serve
```

Output esperado:
```
✔ Compiled successfully.

✔ Build at: 2026-05-22T12:30:45.123Z - Hash: abc123def456
  1.2MB chunk (main) 123.45 kB
  456.78 kB chunk (polyfills)

Initial chunk sizes:
  main.js        458.45 kB

Build at: 2026-05-22T12:30:45.123Z — 1.234s

Watch mode enabled. Watching for file changes...

Application bundle generation complete. [1.234 seconds]
⠋ Building...

  ✔ Build at: 2026-05-22T12:30:46.789Z
  
** Angular Live Development Server is listening on localhost:4200 **

✔ Compiled successfully. ✔
```

### 4️⃣ Aceder à Aplicação

Abra o navegador e aceda a:
```
http://localhost:4200
```

Verá a tabela com a carteira de ações carregada! 🎉

## Estrutura do Código Explicada

### 1. Componente Principal (`app.component.ts`)

Este ficheiro contém toda a lógica:

- **`stocks`**: Array com os dados brutos do JSON
- **`stocksWithCalculations`**: Array com os dados processados (includes cálculos)
- **`summary`**: Objeto com os totais
- **`loadPortfolio()`**: Carrega o JSON e cotações
- **`processPortfolioData()`**: Calcula todos os valores
- **`calculateSummary()`**: Calcula os totais
- **Métodos de formatação**: `formatCurrency()`, `formatPercentage()`, `formatDate()`

### 2. Template HTML (`app.component.html`)

Estrutura visual com:

- Cabeçalho com resumo (4 cards)
- Tabela com dados das ações
- Linha de totais no final

### 3. Serviço de Stock (`stock.service.ts`)

Obtém cotações:

- **`getStockPrice(ticker)`**: Obtém a cotação de uma ação
- **`getMultipleStockPrices(tickers)`**: Obtém múltiplas cotações em paralelo

Por enquanto usa **dados mock**. Para usar uma API real:
1. Descomentar a seção "VERSÃO COM API REAL"
2. Adicionar sua chave de API

### 4. Modelos (`models/stock.ts`)

Define as interfaces TypeScript:

- **`Stock`**: Estrutura básica da ação
- **`StockRow`**: Stock + cálculos
- **`PortfolioSummary`**: Totais e resumo

### 5. Dados (`assets/carteira.json`)

Ficheiro JSON com as ações:

```json
[
  {
    "ticker": "MSFT",
    "empresa": "Microsoft",
    "dataCompra": "2026-03-01",
    "quantidade": 20,
    "precoCompra": 320
  },
  ...
]
```

## Estrutura CSS

### `styles.css` (Global)
- Estilos gerais
- Cores e formatação
- Classes utilitárias (`.text-positive`, `.text-negative`)

### `app.component.css` (Componente)
- Header com gradiente
- Cards de resumo
- Tabela bonita
- Responsividade (mobile, tablet, desktop)

## Fluxo de Dados

```
1. Aplicação Inicia (ngOnInit)
         ↓
2. Carrega JSON (carteira.json)
         ↓
3. Extrai tickers (MSFT, TSLA, ...)
         ↓
4. Obtém cotações (StockService)
         ↓
5. Processa dados (calcula totais, variações)
         ↓
6. Atualiza variáveis (@Component)
         ↓
7. Template renderiza (app.component.html)
         ↓
8. Utilizador vê a tabela com cores e dados formatados
```

## Comandos Úteis

| Comando | O que faz |
|---------|-----------|
| `npm start` | Inicia o servidor de desenvolvimento |
| `npm run build` | Compila a aplicação para produção |
| `npm run watch` | Recompila quando há mudanças |
| `ng serve --open` | Inicia e abre no navegador automaticamente |
| `ng lint` | Verifica erros de código |

## Dicas para Modificações

### Adicionar uma nova ação
1. Edite `src/assets/carteira.json`
2. Adicione um novo objeto
3. O serviço automaticamente obterá a cotação

### Mudar o layout
1. Edite `src/app/app.component.html` para mudar a estrutura
2. Edite `src/app/app.component.css` para mudar os estilos

### Adicionar cálculos
1. Edite `src/app/app.component.ts` (método `processPortfolioData()`)
2. Adicione a variável a `StockRow` em `models/stock.ts`
3. Exiba no template HTML

### Conectar uma API real
1. Obtenha uma chave em Alpha Vantage, Finnhub, ou Marketstack
2. No `stock.service.ts`, descomentar código da versão com API
3. Substituir `API_KEY` pela sua chave
4. Testar!

## Troubleshooting

### ❌ "ng: command not found"
```bash
npm install -g @angular/cli
```

### ❌ "Port 4200 already in use"
```bash
ng serve --port 4201
```

### ❌ Cachê dos estilos antigos
- Limpar cache do navegador (Ctrl+Shift+Delete ou Cmd+Shift+Delete)
- Ou abrir em aba incógnita

### ❌ Ficheiro não encontrado
- Verifique a path dos ficheiros
- Espaços nos nomes podem causar problemas
- Use nomes sem caracteres especiais

## Conclusão

Parabéns! 🎉 Tem agora uma aplicação Angular completa, bem estruturada e pronta para funcionar!

A aplicação está pronta para ser expandida com:
- Base de dados real
- Autenticação
- Mais gráficos
- Histórico de cotações

Bom trabalho! 📊
