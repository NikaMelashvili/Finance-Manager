import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-home',
  imports: [RouterLink],
  template: `
    <section class="py-5 text-center mx-auto" style="max-width: 44rem">
      <h1 class="display-5 page-title mb-3">Know what you can afford to enjoy.</h1>
      <p class="lead text-secondary mb-4">
        Log your income, essentials and debts each month. Finance Manager charts your trends and uses a
        machine-learning model to estimate a discretionary budget that fits your profile and goals.
      </p>
      @if (auth.isLoggedIn()) {
        <a class="btn btn-primary btn-lg px-4" routerLink="/dashboard">Go to your dashboard</a>
      } @else {
        <div class="d-flex gap-2 justify-content-center">
          <a class="btn btn-primary btn-lg px-4" routerLink="/signup">Get started</a>
          <a class="btn btn-outline-secondary btn-lg px-4" routerLink="/login">Log in</a>
        </div>
      }
    </section>

    <section class="row g-4 pb-5">
      @for (feature of features; track feature.title) {
        <div class="col-md-4">
          <div class="card h-100 p-4">
            <h2 class="h5 fw-semibold">{{ feature.title }}</h2>
            <p class="text-secondary mb-0">{{ feature.text }}</p>
          </div>
        </div>
      }
    </section>
  `,
})
export class Home {
  protected readonly auth = inject(AuthService);

  protected readonly features = [
    {
      title: 'One record per month',
      text: 'Capture income, savings, debts and spending in a minute. Your profile details carry over to the next month.',
    },
    {
      title: 'See the trend',
      text: 'Your dashboard charts income against essential and discretionary spending, month by month.',
    },
    {
      title: 'A budget that fits you',
      text: 'The analysis weighs disposable income, debts, emergency savings, risk appetite and goals.',
    },
  ];
}
