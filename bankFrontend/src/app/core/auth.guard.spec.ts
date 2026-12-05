import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, RouterStateSnapshot, UrlTree, provideRouter } from '@angular/router';
import { authGuard, guestGuard } from './auth.guard';
import { AuthService } from './auth.service';

describe('auth guards', () => {
  const route = {} as ActivatedRouteSnapshot;
  const state = { url: '/records' } as RouterStateSnapshot;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()] });
  });

  async function logIn(): Promise<void> {
    const restoring = TestBed.inject(AuthService).restoreSession();
    TestBed.inject(HttpTestingController).expectOne('/api/users/me')
      .flush({ id: 1, email: 'a@example.com', hasProfilePicture: false, createdAt: null });
    await restoring;
  }

  it('sends guests to login with a return URL', () => {
    const result = TestBed.runInInjectionContext(() => authGuard(route, state)) as UrlTree;
    expect(result.toString()).toBe('/login?returnUrl=%2Frecords');
  });

  it('lets logged-in users through, and keeps them off the login page', async () => {
    await logIn();
    expect(TestBed.runInInjectionContext(() => authGuard(route, state))).toBe(true);
    const result = TestBed.runInInjectionContext(() => guestGuard(route, state)) as UrlTree;
    expect(result.toString()).toBe('/dashboard');
  });
});
