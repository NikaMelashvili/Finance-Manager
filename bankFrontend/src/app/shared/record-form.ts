import { Component, OnInit, inject, input, output, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Observable } from 'rxjs';
import { errorMessage } from '../core/errors';
import { FinanceService } from '../core/finance.service';
import {
  EDUCATION_LEVELS,
  EMPLOYMENT_STATUSES,
  FinancialRecord,
  FinancialRecordInput,
  LONG_TERM_GOALS,
  RISK_APPETITES,
} from '../core/models';
import { currentMonth, fromMonthInput, nextMonth, toMonthInput } from './months';

type MoneyField = 'income' | 'monthlyEssentials' | 'monthlyDiscretionary' | 'savings' | 'creditUsage' | 'loanBalance' | 'investmentPortfolio';

@Component({
  selector: 'app-record-form',
  imports: [ReactiveFormsModule],
  template: `
    <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
      @if (error()) {
        <div class="alert alert-danger py-2" role="alert">{{ error() }}</div>
      }

      <div class="row g-3">
        <div class="col-sm-6 col-lg-4">
          <label class="form-label" for="month">Month</label>
          <input id="month" type="month" class="form-control" formControlName="month" [max]="maxMonth"
                 [class.is-invalid]="invalid('month')" />
          <div class="invalid-feedback">Pick a month that is not in the future.</div>
        </div>
      </div>

      @for (section of moneySections; track section.title) {
        <h3 class="h6 fw-semibold mt-4 mb-1">{{ section.title }}</h3>
        <p class="small text-secondary mb-2">{{ section.hint }}</p>
        <div class="row g-3">
          @for (field of section.fields; track field.name) {
            <div class="col-sm-6 col-lg-3">
              <label class="form-label" [for]="field.name">{{ field.label }}</label>
              <div class="input-group has-validation">
                <span class="input-group-text">₾</span>
                <input [id]="field.name" type="number" min="0" step="0.01" inputmode="decimal"
                       class="form-control text-tabular" [formControlName]="field.name"
                       [class.is-invalid]="invalid(field.name)" />
                <div class="invalid-feedback">Enter an amount of 0 or more.</div>
              </div>
            </div>
          }
        </div>
      }

      <h3 class="h6 fw-semibold mt-4 mb-1">About you</h3>
      <p class="small text-secondary mb-2">These usually stay the same, so they are pre-filled from your last record.</p>
      <div class="row g-3">
        <div class="col-sm-6 col-lg-3">
          <label class="form-label" for="age">Age</label>
          <input id="age" type="number" min="16" max="100" class="form-control" formControlName="age"
                 [class.is-invalid]="invalid('age')" />
          <div class="invalid-feedback">Between 16 and 100.</div>
        </div>
        <div class="col-sm-6 col-lg-3">
          <label class="form-label" for="creditScore">Credit score</label>
          <input id="creditScore" type="number" min="300" max="850" class="form-control" formControlName="creditScore"
                 [class.is-invalid]="invalid('creditScore')" />
          <div class="invalid-feedback">Between 300 and 850.</div>
        </div>
        <div class="col-sm-6 col-lg-3">
          <label class="form-label" for="employmentStatus">Employment</label>
          <select id="employmentStatus" class="form-select" formControlName="employmentStatus">
            @for (o of employmentStatuses; track o.value) { <option [value]="o.value">{{ o.label }}</option> }
          </select>
        </div>
        <div class="col-sm-6 col-lg-3">
          <label class="form-label" for="educationLevel">Education</label>
          <select id="educationLevel" class="form-select" formControlName="educationLevel">
            @for (o of educationLevels; track o.value) { <option [value]="o.value">{{ o.label }}</option> }
          </select>
        </div>
        <div class="col-sm-6 col-lg-3">
          <label class="form-label" for="riskAppetite">Risk appetite</label>
          <select id="riskAppetite" class="form-select" formControlName="riskAppetite">
            @for (o of riskAppetites; track o.value) { <option [value]="o.value">{{ o.label }}</option> }
          </select>
        </div>
        <div class="col-sm-6 col-lg-3">
          <label class="form-label" for="longTermGoal">Main long-term goal</label>
          <select id="longTermGoal" class="form-select" formControlName="longTermGoal">
            @for (o of longTermGoals; track o.value) { <option [value]="o.value">{{ o.label }}</option> }
          </select>
        </div>
      </div>

      <div class="d-flex gap-2 justify-content-end mt-4">
        <button type="button" class="btn btn-outline-secondary" (click)="cancelled.emit()">Cancel</button>
        <button type="submit" class="btn btn-primary" [disabled]="saving()">
          @if (saving()) {
            <span class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>
          }
          {{ record() ? 'Save changes' : 'Add month' }}
        </button>
      </div>
    </form>
  `,
})
export class RecordForm implements OnInit {
  private readonly finance = inject(FinanceService);

  /** The record being edited; null to create a new one. */
  readonly record = input<FinancialRecord | null>(null);
  /** The latest existing record, used to pre-fill a new one. */
  readonly previous = input<FinancialRecord | null>(null);

  readonly saved = output<FinancialRecord>();
  readonly cancelled = output<void>();

  protected readonly saving = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly maxMonth = currentMonth();

  protected readonly riskAppetites = RISK_APPETITES;
  protected readonly employmentStatuses = EMPLOYMENT_STATUSES;
  protected readonly educationLevels = EDUCATION_LEVELS;
  protected readonly longTermGoals = LONG_TERM_GOALS;

  protected readonly moneySections: { title: string; hint: string; fields: { name: MoneyField; label: string }[] }[] = [
    {
      title: 'Income & spending this month',
      hint: 'Essentials are rent, bills, groceries and transport. Discretionary is everything else.',
      fields: [
        { name: 'income', label: 'Income (after tax)' },
        { name: 'monthlyEssentials', label: 'Essential spending' },
        { name: 'monthlyDiscretionary', label: 'Discretionary spending' },
      ],
    },
    {
      title: 'Balances at the end of the month',
      hint: 'What you hold and what you owe.',
      fields: [
        { name: 'savings', label: 'Savings' },
        { name: 'investmentPortfolio', label: 'Investments' },
        { name: 'creditUsage', label: 'Credit card debt' },
        { name: 'loanBalance', label: 'Loans outstanding' },
      ],
    },
  ];

  private readonly money = [Validators.required, Validators.min(0)];

  protected readonly form = inject(NonNullableFormBuilder).group({
    month: [this.maxMonth, [Validators.required, maxMonthValidator(this.maxMonth)]],
    income: [null as number | null, this.money],
    monthlyEssentials: [null as number | null, this.money],
    monthlyDiscretionary: [null as number | null, this.money],
    savings: [null as number | null, this.money],
    investmentPortfolio: [0 as number | null, this.money],
    creditUsage: [0 as number | null, this.money],
    loanBalance: [0 as number | null, this.money],
    age: [null as number | null, [Validators.required, Validators.min(16), Validators.max(100)]],
    creditScore: [700 as number | null, [Validators.required, Validators.min(300), Validators.max(850)]],
    riskAppetite: ['medium' as FinancialRecordInput['riskAppetite']],
    employmentStatus: ['full-time' as FinancialRecordInput['employmentStatus']],
    educationLevel: ["bachelor's" as FinancialRecordInput['educationLevel']],
    longTermGoal: ['retirement' as FinancialRecordInput['longTermGoal']],
  });

  ngOnInit(): void {
    const record = this.record();
    const previous = this.previous();
    if (record) {
      this.form.patchValue({ ...record, month: toMonthInput(record.month) });
    } else if (previous) {
      const following = nextMonth(toMonthInput(previous.month));
      this.form.patchValue({
        ...previous,
        month: following <= this.maxMonth ? following : this.maxMonth,
        income: previous.income,
        monthlyEssentials: null,
        monthlyDiscretionary: null,
      });
    }
  }

  protected invalid(name: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[name];
    return control.touched && control.invalid;
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const value = this.form.getRawValue();
    const payload = { ...value, month: fromMonthInput(value.month) } as FinancialRecordInput;
    const existing = this.record();
    const request: Observable<FinancialRecord> = existing
      ? this.finance.update(existing.id, payload)
      : this.finance.create(payload);

    this.saving.set(true);
    this.error.set(null);
    request.subscribe({
      next: (saved) => this.saved.emit(saved),
      error: (err) => {
        this.error.set(errorMessage(err));
        this.saving.set(false);
      },
    });
  }
}

function maxMonthValidator(max: string) {
  return (control: { value: string }) => (control.value && control.value > max ? { future: true } : null);
}
