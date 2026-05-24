# 🚀 Guia de Expansão - Stock Portfolio

Este documento contém dicas e exemplos para expandir a aplicação com novas funcionalidades.

## 1. Usar uma API Real de Cotações

### Opção A: Alpha Vantage

1. **Registar-se** em https://www.alphavantage.co/
2. **Obter chave de API** (enviada por email)
3. **Modificar** `stock.service.ts`:

```typescript
private readonly API_KEY = 'sua_chave_aqui';
private readonly API_URL = 'https://www.alphavantage.co/query';

getStockPrice(ticker: string): Observable<number> {
  const params = {
    function: 'GLOBAL_QUOTE',
    symbol: ticker,
    apikey: this.API_KEY
  };
  
  return this.http.get<any>(this.API_URL, { params }).pipe(
    map(response => {
      const price = parseFloat(response['Global Quote']['05. price']);
      return isNaN(price) ? 0 : price;
    }),
    catchError(() => of(0))
  );
}
```

### Opção B: Finnhub

1. **Registar** em https://finnhub.io/
2. **Documentação**: https://finnhub.io/docs/api

```typescript
private readonly API_KEY = 'sua_chave_aqui';
private readonly API_URL = 'https://finnhub.io/api/v1/quote';

getStockPrice(ticker: string): Observable<number> {
  const params = {
    symbol: ticker,
    token: this.API_KEY
  };
  
  return this.http.get<any>(this.API_URL, { params }).pipe(
    map(response => response.c || 0), // 'c' = current price
    catchError(() => of(0))
  );
}
```

## 2. Guardar Dados em Base de Dados

### Opção A: Firebase (Mais fácil)

1. **Instalar Firebase**:
```bash
npm install firebase @angular/fire
```

2. **Configurar** em `app.component.ts`:

```typescript
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'YOUR_API_KEY',
  projectId: 'YOUR_PROJECT_ID',
  // ... outras configs
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
```

3. **Carregar carteira da BD**:

```typescript
async loadPortfolioFromDB(): Promise<Stock[]> {
  const querySnapshot = await getDocs(collection(db, 'carteiras'));
  return querySnapshot.docs.map(doc => doc.data() as Stock);
}
```

### Opção B: Node.js + MongoDB

1. **Criar backend simples** (arquivo `backend.js`):

```typescript
// Instalar: npm install express mongodb cors

const express = require('express');
const { MongoClient } = require('mongodb');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const mongoUrl = 'mongodb://localhost:27017';
const client = new MongoClient(mongoUrl);

// Obter carteira
app.get('/api/carteira', async (req, res) => {
  await client.connect();
  const db = client.db('stock_portfolio');
  const carteira = await db.collection('carteiras').find({}).toArray();
  res.json(carteira);
});

// Guardar carteira
app.post('/api/carteira', async (req, res) => {
  await client.connect();
  const db = client.db('stock_portfolio');
  await db.collection('carteiras').insertOne(req.body);
  res.json({ success: true });
});

app.listen(3000, () => console.log('Server running on port 3000'));
```

2. **Usar no Angular**:

```typescript
loadPortfolioFromDB(): Observable<Stock[]> {
  return this.http.get<Stock[]>('http://localhost:3000/api/carteira');
}

savePortfolioDB(stocks: Stock[]): Observable<any> {
  return this.http.post('http://localhost:3000/api/carteira', stocks);
}
```

## 3. Adicionar Gráficos

### Usar Chart.js

1. **Instalar**:
```bash
npm install chart.js ng2-charts
```

2. **Criar novo componente**:

```typescript
import { Chart, registerables } from 'chart.js';
Chart.register(...registerables);

export class PortfolioChartComponent {
  canvas: any;
  ctx: any;
  chart: Chart | null = null;

  createChart(labels: string[], data: number[]) {
    this.chart = new Chart(this.canvas, {
      type: 'pie',
      data: {
        labels: labels,
        datasets: [{
          data: data,
          backgroundColor: [
            '#FF6384',
            '#36A2EB',
            '#FFCE56',
            '#4BC0C0',
            '#9966FF'
          ]
        }]
      }
    });
  }
}
```

## 4. Sistema de Notificações

### Alertas de Preços

```typescript
export class AlertService {
  constructor(private stockService: StockService) {}

  createPriceAlert(ticker: string, targetPrice: number) {
    setInterval(() => {
      this.stockService.getStockPrice(ticker).subscribe(price => {
        if (price >= targetPrice) {
          this.notifyUser(`${ticker} atingiu €${price}!`);
        }
      });
    }, 60000); // Verificar cada minuto
  }

  notifyUser(message: string) {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('Stock Alert', { body: message });
    }
  }
}
```

## 5. Autenticação com Google

```typescript
import { GoogleOAuthModule } from '@react-oauth/google';

// No module:
GoogleOAuthModule.forRoot({
  clientId: 'YOUR_CLIENT_ID'
})

// No componente:
login(response: any) {
  const token = response.credential;
  // Enviar para backend para validação
  this.http.post('/api/login', { token }).subscribe(...);
}
```

## 6. Exportar para PDF

```bash
npm install jspdf
```

```typescript
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';

exportToPDF() {
  const doc = new jsPDF();
  
  // Adicionar tabela
  (doc as any).autoTable({
    head: [['Ticker', 'Empresa', 'QT', 'Total', 'Valor', 'Variação']],
    body: this.stocksWithCalculations.map(s => [
      s.ticker,
      s.empresa,
      s.quantidade,
      s.total,
      s.valor,
      s.variacao + '%'
    ])
  });
  
  doc.save('carteira.pdf');
}
```

## 7. Melhorar a Interface com Componentes

### Componente de Ação Individual

```typescript
// stock-card.component.ts
@Component({
  selector: 'app-stock-card',
  template: `
    <div class="card">
      <div class="card-header">{{ stock.ticker }}</div>
      <div class="card-body">
        <p>{{ stock.empresa }}</p>
        <p>Cotação: {{ stock.cotacaoAtual | currency }}</p>
        <p [ngClass]="getVariacaoClass(stock.variacao)">
          {{ stock.variacao }}%
        </p>
      </div>
    </div>
  `
})
export class StockCardComponent {
  @Input() stock!: StockRow;
}
```

## 8. Modo Escuro

Adicionar ao `app.component.css`:

```css
.dark-mode {
  background-color: #1e1e1e;
  color: white;
}

.dark-mode .table {
  background-color: #2d2d2d;
  color: white;
}

.dark-mode .table thead th {
  background-color: #1a1a1a;
}
```

No `app.component.ts`:

```typescript
isDarkMode = false;

toggleDarkMode() {
  this.isDarkMode = !this.isDarkMode;
  document.body.classList.toggle('dark-mode');
}
```

## 9. Histórico de Variações

```typescript
export interface PriceHistory {
  ticker: string;
  prices: { date: Date; price: number }[];
}

saveHistory(ticker: string, price: number) {
  const history = localStorage.getItem(`history_${ticker}`);
  const data = history ? JSON.parse(history) : [];
  data.push({ date: new Date(), price });
  localStorage.setItem(`history_${ticker}`, JSON.stringify(data));
}

getHistory(ticker: string): { date: Date; price: number }[] {
  const history = localStorage.getItem(`history_${ticker}`);
  return history ? JSON.parse(history) : [];
}
```

## 10. Múltiplas Carteiras

```typescript
interface Carteira {
  id: string;
  nome: string;
  stocks: Stock[];
  dataCriacao: Date;
}

@Component({...})
export class AppComponent {
  carteiras: Carteira[] = [];
  carteiraAtiva: Carteira | null = null;

  createCarteira(nome: string) {
    const novaCarteira: Carteira = {
      id: this.generateId(),
      nome,
      stocks: [],
      dataCriacao: new Date()
    };
    this.carteiras.push(novaCarteira);
  }

  switchCarteira(id: string) {
    this.carteiraAtiva = this.carteiras.find(c => c.id === id) || null;
  }

  private generateId(): string {
    return Math.random().toString(36).substr(2, 9);
  }
}
```

## Próximos Passos Recomendados

1. ✅ **Usar API real** de cotações (começo mais fácil)
2. ✅ **Melhorar UI** com Bootstrap components
3. ✅ **Adicionar gráficos** para visualização
4. ✅ **Base de dados** para persistência
5. ✅ **Autenticação** para múltiplos utilizadores
6. ✅ **Notificações** para alertas
7. ✅ **Histórico** de cotações
8. ✅ **Exportação** em PDF/Excel

## Recursos Úteis

- [Documentação Angular](https://angular.io/docs)
- [Documentação Bootstrap](https://getbootstrap.com/docs)
- [Chart.js](https://www.chartjs.org/)
- [Firebase](https://firebase.google.com/)
- [Alpha Vantage API](https://www.alphavantage.co/)
- [RxJS](https://rxjs.dev/)

Boa sorte na expansão! 🚀
