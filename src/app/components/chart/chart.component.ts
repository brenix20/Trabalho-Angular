import { Component, Input, OnInit, OnChanges, SimpleChanges, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-chart',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './chart.component.html',
  styleUrls: ['./chart.component.css']
})
export class ChartComponent implements OnInit, OnChanges {
  @Input() symbol = '';
  @Input() market: 'stock' | 'crypto' = 'stock';
  @Input() days = 30;
  @Input() open = false; // only fetch when opened

  loading = true;
  error: string | null = null;
  prices: number[] = [];
  labels: string[] = [];
  hoveredIndex: number | null = null;
  tooltipLeft = 0;
  tooltipTop = 0;
  peaks: number[] = [];
  private containerEl: HTMLElement | null = null;

  private readonly API_KEY = 'd89dfuhr01qla01n4idgd89dfuhr01qla01n4ie0';
  private readonly CANDLE_URL = 'https://finnhub.io/api/v1/stock/candle';

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    // If component was opened already, fetch. Otherwise wait for open signal.
    if (this.open) this.fetchHistory();
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['open'] && changes['open'].currentValue === true) {
      if (!this.prices || this.prices.length === 0) this.fetchHistory();
    }
    if (changes['days'] && !changes['days'].firstChange && this.open) {
      this.fetchHistory();
    }
  }

  onDaysChange(val: string | number) {
    const d = Number(val) || 30;
    if (d === this.days) return;
    this.days = d;
    this.fetchHistory();
  }

  fetchHistory(): void {
    this.loading = true;
    this.error = null;

    const to = Math.floor(Date.now() / 1000);
    const from = to - this.days * 24 * 60 * 60;
    const symbolParam = this.market === 'crypto' ? `BINANCE:${this.symbol}USDT` : this.symbol;

    this.http.get<any>(this.CANDLE_URL, {
      params: { symbol: symbolParam, resolution: 'D', from: String(from), to: String(to), token: this.API_KEY }
    }).subscribe({
      next: (resp) => {
        if (resp && resp.s === 'ok' && Array.isArray(resp.c) && resp.c.length) {
          this.prices = resp.c as number[];
          this.labels = (resp.t || []).map((ts: number) => new Date(ts * 1000).toLocaleDateString());
          this.computePeaks();
          this.loading = false;
        } else {
          // fallback to alternative sources
          this.tryFallback(symbolParam, from, to);
        }
      },
      error: (err) => {
        // try fallback sources
        this.tryFallback(symbolParam, from, to, err);
      }
    });
  }

  private tryFallback(symbolParam: string, from: number, to: number, originalErr?: any) {
    if (this.market === 'crypto') {
      // Binance klines (no API key)
      const binSymbol = symbolParam.replace('BINANCE:', ''); // e.g. BTCUSDT
      const url = `https://api.binance.com/api/v3/klines?symbol=${binSymbol}&interval=1d&limit=${this.days}`;
      this.http.get<any>(url).subscribe({
        next: (resp) => {
            if (Array.isArray(resp) && resp.length) {
            this.prices = resp.map((row: any[]) => Number(row[4]));
            this.labels = resp.map((row: any[]) => new Date(row[0]).toLocaleDateString());
            this.computePeaks();
            this.loading = false;
            return;
          }
          this.error = 'Sem dados históricos disponíveis (binance).';
          this.loading = false;
        },
        error: (err) => {
          this.error = 'Erro ao obter histórico (binance): ' + (err?.message || err);
          this.loading = false;
        }
      });
    } else {
      // Try Yahoo Finance chart API for stocks
      const proxyUrl = `http://localhost:3000/api/yahoo-chart?symbol=${symbolParam}&days=${this.days}`;
      this.http.get<any>(proxyUrl).subscribe({
        next: (resp) => {
          try {
            const result = resp.chart && resp.chart.result && resp.chart.result[0];
            const closes = result.indicators.quote[0].close as number[];
            const timestamps = result.timestamp as number[];
            if (Array.isArray(closes) && closes.length) {
              this.prices = closes;
              this.labels = timestamps.map((ts: number) => new Date(ts * 1000).toLocaleDateString());
              this.computePeaks();
            } else {
              this.error = 'Sem dados históricos disponíveis (yahoo).';
            }
          } catch (e) {
            this.error = 'Erro a processar dados (yahoo).';
          }
          this.loading = false;
        },
        error: (err) => {
          this.error = 'Erro ao obter histórico (yahoo): ' + (err?.message || err);
          this.loading = false;
        }
      });
    }
  }

  // Simple SVG polyline points generator
  getPoints(width = 900, height = 340, left = 80, top = 20, right = 20, bottom = 60): string {
    if (!this.prices || this.prices.length === 0) return '';
    const min = Math.min(...this.prices);
    const max = Math.max(...this.prices);
    const len = this.prices.length;
    const usableW = Math.max(10, width - left - right);
    const usableH = Math.max(10, height - top - bottom);
    return this.prices.map((p, i) => {
      const x = left + (i / (len - 1)) * usableW;
      const y = top + (1 - ((p - min) / (max - min || 1))) * usableH;
      return `${x},${y}`;
    }).join(' ');
  }

  getPoint(i: number, width = 900, height = 340, left = 80, top = 20, right = 20, bottom = 60) {
    const min = Math.min(...this.prices);
    const max = Math.max(...this.prices);
    const len = this.prices.length;
    const usableW = Math.max(10, width - left - right);
    const usableH = Math.max(10, height - top - bottom);
    const x = left + (i / (len - 1)) * usableW;
    const y = top + (1 - ((this.prices[i] - min) / (max - min || 1))) * usableH;
    return { x, y };
  }

  getYAxisTicks(count = 4) {
    const min = this.getMin();
    const max = this.getMax();
    const ticks: number[] = [];
    if (max === min) {
      for (let i = 0; i <= count; i++) ticks.push(max);
      return ticks;
    }
    for (let i = 0; i <= count; i++) {
      ticks.push(min + (i / count) * (max - min));
    }
    return ticks.reverse();
  }

  onMouseMove(ev: MouseEvent, width = 900, height = 340, left = 80, top = 20, right = 20, bottom = 60) {
    const target = ev.currentTarget as SVGElement;
    const rect = target.getBoundingClientRect();
    const mouseX = ev.clientX - rect.left;
    const mouseY = ev.clientY - rect.top;
    // find nearest point by x distance then euclidean with threshold
    let bestIdx = -1;
    let bestDist = Infinity;
    const scaleX = rect.width / width;
    const scaleY = rect.height / height;
    for (let i = 0; i < this.prices.length; i++) {
      const pt = this.getPoint(i, width, height, left, top, right, bottom);
      const px = pt.x * scaleX;
      const py = pt.y * scaleY;
      const dx = px - mouseX;
      const dy = py - mouseY;
      const d = Math.sqrt(dx * dx + dy * dy);
      if (d < bestDist) { bestDist = d; bestIdx = i; }
    }
    // sensitivity threshold (pixels)
    const threshold = 18;
    if (bestIdx >= 0 && bestDist <= threshold) {
      this.hoveredIndex = bestIdx;
      const pt = this.getPoint(bestIdx, width, height, left, top, right, bottom);
      // position tooltip inside container (absolute)
      this.tooltipLeft = (pt.x * scaleX) + 8;
      this.tooltipTop = (pt.y * scaleY) - 28;
    } else {
      this.hoveredIndex = null;
    }
  }

  onMouseLeave() {
    this.hoveredIndex = null;
  }

  getPeaks(): number[] {
    return this.peaks;
  }

  private computePeaks() {
    this.peaks = [];
    if (!this.prices || this.prices.length < 3) return;
    const min = Math.min(...this.prices);
    const max = Math.max(...this.prices);
    const range = max - min || 1;
    const minProminence = range * 0.02; // 2% by default
    const minDistance = Math.max(2, Math.floor(this.prices.length * 0.03)); // at least some spacing
    const candidates: number[] = [];
    for (let i = 1; i < this.prices.length - 1; i++) {
      if (this.prices[i] > this.prices[i - 1] && this.prices[i] > this.prices[i + 1]) {
        const leftDiff = this.prices[i] - Math.min(...this.prices.slice(0, i));
        const rightDiff = this.prices[i] - Math.min(...this.prices.slice(i + 1));
        const prominence = Math.min(leftDiff, rightDiff);
        if (prominence >= minProminence) candidates.push(i);
      }
    }
    // enforce min distance between peaks (keep highest prominence)
    const selected: number[] = [];
    candidates.sort((a, b) => this.prices[b] - this.prices[a]);
    for (const idx of candidates) {
      if (!selected.some(s => Math.abs(s - idx) <= minDistance)) selected.push(idx);
    }
    // sort ascending
    this.peaks = selected.sort((a, b) => a - b);
  }

  getMin(): number { return this.prices.length ? Math.min(...this.prices) : 0; }
  getMax(): number { return this.prices.length ? Math.max(...this.prices) : 0; }
  getLatest(): number { return this.prices.length ? this.prices[this.prices.length - 1] : 0; }
}
