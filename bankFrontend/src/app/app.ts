import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from './core/auth.service';
import { Avatar } from './shared/avatar';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Avatar],
  template: `
    <nav class="navbar navbar-expand-md navbar-dark bg-dark">
      <div class="container">
        <a class="navbar-brand fw-semibold" routerLink="/">Finance Manager</a>
        <button
          class="navbar-toggler"
          type="button"
          aria-controls="mainNav"
          [attr.aria-expanded]="menuOpen()"
          aria-label="Toggle navigation"
          (click)="menuOpen.set(!menuOpen())"
        >
          <span class="navbar-toggler-icon"></span>
        </button>

        <div id="mainNav" class="collapse navbar-collapse" [class.show]="menuOpen()" (click)="menuOpen.set(false)">
          @if (auth.user(); as user) {
            <ul class="navbar-nav me-auto">
              <li class="nav-item">
                <a class="nav-link" routerLink="/dashboard" routerLinkActive="active" ariaCurrentWhenActive="page">Dashboard</a>
              </li>
              <li class="nav-item">
                <a class="nav-link" routerLink="/records" routerLinkActive="active" ariaCurrentWhenActive="page">Monthly records</a>
              </li>
            </ul>
            <div class="d-flex align-items-center gap-2 py-2 py-md-0">
              <app-avatar [user]="user" [size]="32" />
              <span class="text-light small me-2 text-truncate" style="max-width: 14rem">{{ user.email }}</span>
              <button class="btn btn-outline-light btn-sm" type="button" (click)="logout()">Log out</button>
            </div>
          } @else {
            <ul class="navbar-nav ms-auto gap-md-2">
              <li class="nav-item">
                <a class="nav-link" routerLink="/login" routerLinkActive="active">Log in</a>
              </li>
              <li class="nav-item">
                <a class="btn btn-primary btn-sm mt-1" routerLink="/signup">Sign up</a>
              </li>
            </ul>
          }
        </div>
      </div>
    </nav>

    <main class="container py-4">
      <router-outlet />
    </main>
  `,
})
export class App {
  protected readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  protected readonly menuOpen = signal(false);

  protected logout(): void {
    // Even if the request fails, forget the user locally.
    this.auth.logout().subscribe({
      complete: () => this.router.navigate(['/']),
      error: () => {
        this.auth.clear();
        this.router.navigate(['/']);
      },
    });
  }
}
