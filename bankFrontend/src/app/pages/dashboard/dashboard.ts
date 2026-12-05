import { CurrencyPipe, DatePipe, DecimalPipe, PercentPipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { AuthService } from '../../core/auth.service';
import { errorMessage } from '../../core/errors';
import { FinanceService } from '../../core/finance.service';
import { Analysis, FinancialRecord } from '../../core/models';
import { Avatar } from '../../shared/avatar';
import { formatMonth } from '../../shared/months';
import { SpendingChart } from '../../shared/spending-chart';

@Component({
  selector: 'app-dashboard',
  imports: [Avatar, CurrencyPipe, DatePipe, DecimalPipe, PercentPipe, RouterLink, SpendingChart],
  styles: `
    .kpi-label { font-size: 0.8125rem; color: var(--bs-secondary-color); }
    .kpi-value { font-size: 1.625rem; font-weight: 700; letter-spacing: -0.01em; }
    .hero { font-size: 3rem; font-weight: 700; line-height: 1; letter-spacing: -0.02em; }
  `,
  template: `
    @if (auth.user(); as user) {
      <header class="d-flex align-items-center gap-3 mb-4">
        <app-avatar [user]="user" [size]="56" />
        <div>
          <h1 class="h3 page-title mb-0">Dashboard</h1>
          <p class="text-secondary mb-0">{{ user.email }}</p>
        </div>
      </header>
    }

    @if (error()) {
      <div class="alert alert-danger" role="alert">{{ error() }}</div>
    }

    @if (loading()) {
      <div class="text-center py-5"><div class="spinner-border text-primary" role="status"><span class="visually-hidden">Loading</span></div></div>
    } @else if (latest(); as current) {
      <p class="text-secondary small mb-2">Latest month: {{ monthLabel(current.month) }}</p>
      <section class="row g-3 mb-4" aria-label="Latest month at a glance">
        <div class="col-6 col-lg-3">
          <div class="card p-3 h-100">
            <div class="kpi-label">Income</div>
            <div class="kpi-value text-tabular">{{ current.income | currency: 'GEL' : 'symbol-narrow' : '1.0-0' }}</div>
          </div>
        </div>
        <div class="col-6 col-lg-3">
          <div class="card p-3 h-100">
            <div class="kpi-label">Total spending</div>
            <div class="kpi-value text-tabular">{{ current.monthlySpending | currency: 'GEL' : 'symbol-narrow' : '1.0-0' }}</div>
          </div>
        </div>
        <div class="col-6 col-lg-3">
          <div class="card p-3 h-100">
            <div class="kpi-label">Saved this month</div>
            <div class="kpi-value text-tabular" [class.text-danger]="leftOver() < 0">
              {{ leftOver() | currency: 'GEL' : 'symbol-narrow' : '1.0-0' }}
            </div>
            @if (savingsRate() !== null) {
              <div class="small text-secondary">{{ savingsRate() | percent: '1.0-0' }} of income</div>
            }
          </div>
        </div>
        <div class="col-6 col-lg-3">
          <div class="card p-3 h-100">
            <div class="kpi-label">Debt to income</div>
            <div class="kpi-value text-tabular">
              {{ current.debtToIncomeRatio === null ? '–' : (current.debtToIncomeRatio | number: '1.1-1') + '×' }}
            </div>
            <div class="small text-secondary">total debt ÷ monthly income</div>
          </div>
        </div>
      </section>

      <div class="row g-4">
        <section class="col-lg-8">
          <div class="card p-4 h-100">
            <div class="d-flex justify-content-between align-items-baseline mb-3">
              <h2 class="h5 fw-semibold mb-0">Income and spending by month</h2>
              <a routerLink="/records" class="small">View as table</a>
            </div>
            <app-spending-chart [records]="records()" />
          </div>
        </section>

        <section class="col-lg-4">
          <div class="card p-4 h-100 d-flex flex-column">
            <h2 class="h5 fw-semibold">Discretionary budget</h2>
            @if (analysis(); as a) {
              <div class="my-3">
                <div class="hero text-tabular">{{ a.recommendedDiscretionary | currency: 'GEL' : 'symbol-narrow' : '1.0-0' }}</div>
                <div class="text-secondary">recommended per month</div>
              </div>
              <div class="d-flex align-items-center gap-2 mb-3">
                @if (a.actualDiscretionary > a.recommendedDiscretionary) {
                  <span class="badge text-bg-warning">▲ Over budget</span>
                } @else {
                  <span class="badge text-bg-success">✓ Within budget</span>
                }
                <span class="small text-secondary text-tabular">
                  you average {{ a.actualDiscretionary | currency: 'GEL' : 'symbol-narrow' : '1.0-0' }}
                </span>
              </div>
              <p class="small mb-1">{{ a.message }}</p>
              <p class="small text-secondary">Last run {{ a.createdAt | date: 'medium' }}</p>
            } @else {
              <p class="text-secondary my-3">
                Get an estimate of how much you can comfortably spend on non-essentials each month, based on your
                income, debts, savings and goals.
              </p>
            }
            @if (analysisError()) {
              <div class="alert alert-danger py-2 small" role="alert">{{ analysisError() }}</div>
            }
            <button type="button" class="btn btn-primary mt-auto" (click)="runAnalysis()" [disabled]="analysing()">
              @if (analysing()) {
                <span class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>
              }
              {{ analysis() ? 'Re-run analysis' : 'Run analysis' }}
            </button>
          </div>
        </section>
      </div>
    } @else {
      <div class="card p-5 text-center">
        <h2 class="h5 fw-semibold">Your dashboard is empty</h2>
        <p class="text-secondary">Add a month of financial data to see your trends and get a budget recommendation.</p>
        <div><a class="btn btn-primary" routerLink="/records">Add your first month</a></div>
      </div>
    }
  `,
})
export class Dashboard implements OnInit {
  protected readonly auth = inject(AuthService);
  private readonly finance = inject(FinanceService);

  protected readonly records = signal<FinancialRecord[]>([]);
  protected readonly analysis = signal<Analysis | null>(null);
  protected readonly loading = signal(true);
  protected readonly analysing = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly analysisError = signal<string | null>(null);

  /** Records arrive newest first. */
  protected readonly latest = computed(() => this.records()[0] ?? null);
  protected readonly leftOver = computed(() => {
    const r = this.latest();
    return r ? r.income - r.monthlySpending : 0;
  });
  protected readonly savingsRate = computed(() => {
    const r = this.latest();
    return r && r.income > 0 ? this.leftOver() / r.income : null;
  });

  protected readonly monthLabel = (month: string) => formatMonth(month, 'long');

  ngOnInit(): void {
    forkJoin({ records: this.finance.list(), analysis: this.finance.latestAnalysis() }).subscribe({
      next: ({ records, analysis }) => {
        this.records.set(records);
        this.analysis.set(analysis);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(errorMessage(err, 'Could not load your dashboard.'));
        this.loading.set(false);
      },
    });
  }

  protected runAnalysis(): void {
    this.analysing.set(true);
    this.analysisError.set(null);
    this.finance.runAnalysis().subscribe({
      next: (analysis) => {
        this.analysis.set(analysis);
        this.analysing.set(false);
      },
      error: (err) => {
        this.analysisError.set(errorMessage(err));
        this.analysing.set(false);
      },
    });
  }
}
