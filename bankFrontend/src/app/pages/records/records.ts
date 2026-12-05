import { CurrencyPipe, DecimalPipe } from '@angular/common';
import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { errorMessage } from '../../core/errors';
import { FinanceService } from '../../core/finance.service';
import { FinancialRecord } from '../../core/models';
import { formatMonth } from '../../shared/months';
import { RecordForm } from '../../shared/record-form';

@Component({
  selector: 'app-records',
  imports: [CurrencyPipe, DecimalPipe, RecordForm, RouterLink],
  template: `
    <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-4">
      <div>
        <h1 class="h3 page-title mb-0">Monthly records</h1>
        <p class="text-secondary mb-0">One record per month. The analysis uses your latest 12.</p>
      </div>
      @if (editing() === null) {
        <button type="button" class="btn btn-primary" (click)="editing.set('new')">Add month</button>
      }
    </div>

    @if (welcome() && !records().length && !loading()) {
      <div class="alert alert-primary" role="status">
        Welcome! Start by adding this month's numbers. Rough figures are fine; you can edit them later.
      </div>
    }
    @if (error()) {
      <div class="alert alert-danger" role="alert">{{ error() }}</div>
    }

    @if (editing(); as target) {
      <section class="card p-4 mb-4">
        <h2 class="h5 fw-semibold mb-3">
          {{ target === 'new' ? 'Add a month' : 'Edit ' + monthLabel(target.month) }}
        </h2>
        <app-record-form
          [record]="target === 'new' ? null : target"
          [previous]="latest()"
          (saved)="onSaved($event)"
          (cancelled)="editing.set(null)"
        />
      </section>
    }

    @if (loading()) {
      <div class="text-center py-5"><div class="spinner-border text-primary" role="status"><span class="visually-hidden">Loading</span></div></div>
    } @else if (records().length) {
      <div class="card">
        <div class="table-responsive">
          <table class="table table-hover align-middle mb-0 text-tabular">
            <caption class="visually-hidden">Your monthly financial records, newest first</caption>
            <thead class="table-light">
              <tr>
                <th scope="col">Month</th>
                <th scope="col" class="text-end">Income</th>
                <th scope="col" class="text-end">Essentials</th>
                <th scope="col" class="text-end">Discretionary</th>
                <th scope="col" class="text-end">Left over</th>
                <th scope="col" class="text-end">Savings</th>
                <th scope="col" class="text-end">Debt</th>
                <th scope="col" class="text-end" title="Total debt divided by monthly income">Debt / income</th>
                <th scope="col"><span class="visually-hidden">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              @for (r of records(); track r.id) {
                <tr>
                  <th scope="row" class="fw-semibold text-nowrap">{{ monthLabel(r.month) }}</th>
                  <td class="text-end">{{ r.income | currency: 'GEL' : 'symbol-narrow' : '1.0-0' }}</td>
                  <td class="text-end">{{ r.monthlyEssentials | currency: 'GEL' : 'symbol-narrow' : '1.0-0' }}</td>
                  <td class="text-end">{{ r.monthlyDiscretionary | currency: 'GEL' : 'symbol-narrow' : '1.0-0' }}</td>
                  <td class="text-end" [class.text-danger]="r.income - r.monthlySpending < 0">
                    {{ r.income - r.monthlySpending | currency: 'GEL' : 'symbol-narrow' : '1.0-0' }}
                  </td>
                  <td class="text-end">{{ r.savings | currency: 'GEL' : 'symbol-narrow' : '1.0-0' }}</td>
                  <td class="text-end">{{ r.loanBalance + r.creditUsage | currency: 'GEL' : 'symbol-narrow' : '1.0-0' }}</td>
                  <td class="text-end">{{ r.debtToIncomeRatio === null ? '–' : (r.debtToIncomeRatio | number: '1.2-2') + '×' }}</td>
                  <td class="text-end text-nowrap">
                    <button type="button" class="btn btn-sm btn-outline-secondary me-1" (click)="editing.set(r)"
                            [attr.aria-label]="'Edit ' + monthLabel(r.month)">Edit</button>
                    <button type="button" class="btn btn-sm btn-outline-danger" (click)="remove(r)"
                            [disabled]="deletingId() === r.id"
                            [attr.aria-label]="'Delete ' + monthLabel(r.month)">Delete</button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
      @if (records().length && editing() === null) {
        <p class="mt-3 text-secondary">
          Ready for insights? <a routerLink="/dashboard">Run an analysis on your dashboard</a>.
        </p>
      }
    } @else if (editing() === null) {
      <div class="card p-5 text-center">
        <h2 class="h5 fw-semibold">No records yet</h2>
        <p class="text-secondary">Add your first month to see trends and get a budget recommendation.</p>
        <div><button type="button" class="btn btn-primary" (click)="editing.set('new')">Add your first month</button></div>
      </div>
    }
  `,
})
export class Records implements OnInit {
  private readonly finance = inject(FinanceService);

  /** Set by the sign-up page via the query string. */
  readonly welcome = input<string>();

  protected readonly records = signal<FinancialRecord[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);
  protected readonly editing = signal<FinancialRecord | 'new' | null>(null);
  protected readonly deletingId = signal<number | null>(null);
  /** Records are kept newest first. */
  protected readonly latest = computed<FinancialRecord | null>(() => this.records()[0] ?? null);

  protected readonly monthLabel = (month: string) => formatMonth(month, 'long');

  ngOnInit(): void {
    this.load();
  }

  protected onSaved(saved: FinancialRecord): void {
    this.records.update((list) =>
      [...list.filter((r) => r.id !== saved.id), saved].sort((a, b) => b.month.localeCompare(a.month)),
    );
    this.editing.set(null);
  }

  protected remove(record: FinancialRecord): void {
    if (!confirm(`Delete the record for ${this.monthLabel(record.month)}? This cannot be undone.`)) {
      return;
    }
    this.deletingId.set(record.id);
    this.error.set(null);
    this.finance.delete(record.id).subscribe({
      next: () => {
        this.records.update((list) => list.filter((r) => r.id !== record.id));
        this.deletingId.set(null);
      },
      error: (err) => {
        this.error.set(errorMessage(err));
        this.deletingId.set(null);
      },
    });
  }

  private load(): void {
    this.finance.list().subscribe({
      next: (records) => {
        this.records.set(records);
        this.loading.set(false);
        if (!records.length && this.welcome()) {
          this.editing.set('new');
        }
      },
      error: (err) => {
        this.error.set(errorMessage(err, 'Could not load your records.'));
        this.loading.set(false);
      },
    });
  }
}
