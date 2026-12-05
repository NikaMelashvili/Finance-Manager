import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AuthService } from './auth.service';
import { User } from './models';

const USER: User = { id: 1, email: 'a@example.com', hasProfilePicture: false, createdAt: null };

describe('AuthService', () => {
  let auth: AuthService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    auth = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('restores the session from the server', async () => {
    const restoring = auth.restoreSession();
    http.expectOne('/api/users/me').flush(USER);
    await restoring;
    expect(auth.user()).toEqual(USER);
    expect(auth.isLoggedIn()).toBe(true);
  });

  it('treats a 401 on restore as logged out', async () => {
    const restoring = auth.restoreSession();
    http.expectOne('/api/users/me').flush(null, { status: 401, statusText: 'Unauthorized' });
    await restoring;
    expect(auth.isLoggedIn()).toBe(false);
  });

  it('logs in and out', () => {
    auth.login({ email: USER.email, password: 'password123' }).subscribe();
    const login = http.expectOne('/api/auth/login');
    expect(login.request.method).toBe('POST');
    login.flush(USER);
    expect(auth.user()?.email).toBe(USER.email);

    auth.logout().subscribe();
    http.expectOne('/api/auth/logout').flush(null, { status: 204, statusText: 'No Content' });
    expect(auth.isLoggedIn()).toBe(false);
  });
});
