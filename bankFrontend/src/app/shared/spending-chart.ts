import { Component, ElementRef, OnDestroy, effect, input, viewChild } from '@angular/core';
import {
  BarController,
  BarElement,
  CategoryScale,
  Chart,
  Legend,
  LineController,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip,
} from 'chart.js';
import { FinancialRecord } from '../core/models';
import { formatMonth } from './months';

Chart.register(BarController, BarElement, LineController, LineElement, PointElement, CategoryScale, LinearScale, Tooltip, Legend);

// Categorical slots 1-3 of the validated reference palette (blue, orange, aqua).
const COLORS = { essentials: '#257de0', discretionary: '#f47230', income: '#00b894' };
const SURFACE = '#ffffff';
const TEXT_SECONDARY = '#666666';
const GRID = '#eceef2';

const gel = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'GEL', currencyDisplay: 'narrowSymbol', maximumFractionDigits: 0 });

/**
 * Monthly spending (essentials + discretionary, stacked) against income, all
 * in GEL on a single axis.
 */
@Component({
  selector: 'app-spending-chart',
  template: `
    <div style="position: relative; height: 320px">
      <canvas #canvas role="img" [attr.aria-label]="summary()"></canvas>
    </div>
  `,
})
export class SpendingChart implements OnDestroy {
  /** Records in any order; the chart shows them oldest to newest. */
  readonly records = input.required<FinancialRecord[]>();

  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private chart?: Chart;

  constructor() {
    effect(() => this.render(this.chronological()));
  }

  ngOnDestroy(): void {
    this.chart?.destroy();
  }

  protected summary(): string {
    const records = this.chronological();
    return `Chart of income and spending for ${records.length} months. The same data is listed on the Monthly records page.`;
  }

  private chronological(): FinancialRecord[] {
    return [...this.records()].sort((a, b) => a.month.localeCompare(b.month));
  }

  private render(records: FinancialRecord[]): void {
    const labels = records.map((r) => formatMonth(r.month));
    const essentials = records.map((r) => r.monthlyEssentials);
    const discretionary = records.map((r) => r.monthlyDiscretionary);
    const income = records.map((r) => r.income);

    if (this.chart) {
      this.chart.data.labels = labels;
      this.chart.data.datasets[0].data = income;
      this.chart.data.datasets[1].data = essentials;
      this.chart.data.datasets[2].data = discretionary;
      this.chart.update();
      return;
    }

    this.chart = new Chart(this.canvas().nativeElement, {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            type: 'line',
            label: 'Income',
            data: income,
            order: 0,
            // Its own stack, so income is plotted as-is rather than on top of spending.
            stack: 'income',
            borderColor: COLORS.income,
            backgroundColor: COLORS.income,
            borderWidth: 2,
            pointRadius: 4,
            pointHoverRadius: 6,
            pointBorderColor: SURFACE,
            pointBorderWidth: 2,
            tension: 0.25,
          },
          {
            type: 'bar',
            label: 'Essential spending',
            data: essentials,
            order: 1,
            stack: 'spending',
            backgroundColor: COLORS.essentials,
            borderRadius: 0,
            maxBarThickness: 36,
          },
          {
            type: 'bar',
            label: 'Discretionary spending',
            data: discretionary,
            order: 1,
            stack: 'spending',
            backgroundColor: COLORS.discretionary,
            // 2px surface gap between the stacked segments, rounded data end.
            borderColor: SURFACE,
            borderWidth: { top: 0, left: 0, right: 0, bottom: 2 },
            borderSkipped: false,
            borderRadius: { topLeft: 4, topRight: 4 },
            maxBarThickness: 36,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: prefersReducedMotion() ? false : undefined,
        interaction: { mode: 'index', intersect: false },
        font: { family: "'Rethink Sans', system-ui, sans-serif" },
        scales: {
          x: {
            stacked: true,
            offset: true,
            grid: { display: false },
            border: { color: GRID },
            ticks: { color: TEXT_SECONDARY },
          },
          y: {
            stacked: true,
            beginAtZero: true,
            grid: { color: GRID },
            border: { display: false },
            ticks: { color: TEXT_SECONDARY, callback: (value) => gel.format(Number(value)), maxTicksLimit: 6 },
          },
        },
        plugins: {
          legend: {
            position: 'bottom',
            labels: { usePointStyle: true, boxWidth: 8, boxHeight: 8, padding: 16, color: '#191919' },
          },
          tooltip: {
            backgroundColor: '#191919',
            padding: 10,
            boxPadding: 4,
            usePointStyle: true,
            callbacks: {
              label: (item) => ` ${item.dataset.label}: ${gel.format(Number(item.raw))}`,
            },
          },
        },
      },
    });
  }
}

function prefersReducedMotion(): boolean {
  return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
}
