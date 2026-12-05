import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, firstValueFrom, tap } from 'rxjs';
import { User } from './models';

export interface Credentials {
  email: string;
  password: string;
}

export interface Registration extends Credentials {
  /** Base64-encoded image (no data: prefix), or null. */
  profilePicture: string | null;
}

/**
 * Holds the logged-in user. The JWT itself lives in an HttpOnly cookie that
 * JavaScript cannot read, so the browser attaches it to API calls automatically.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly currentUser = signal<User | null>(null);

  readonly user = this.currentUser.asReadonly();
  readonly isLoggedIn = computed(() => this.currentUser() !== null);

  /** Asks the API who we are; a 401 just means "not logged in". */
  async restoreSession(): Promise<void> {
    try {
      this.currentUser.set(await firstValueFrom(this.http.get<User>('/api/users/me')));
    } catch {
      this.currentUser.set(null);
    }
  }

  login(credentials: Credentials): Observable<User> {
    return this.http.post<User>('/api/auth/login', credentials).pipe(tap((user) => this.currentUser.set(user)));
  }

  register(registration: Registration): Observable<User> {
    return this.http.post<User>('/api/auth/register', registration).pipe(tap((user) => this.currentUser.set(user)));
  }

  logout(): Observable<void> {
    return this.http.post<void>('/api/auth/logout', null).pipe(tap(() => this.clear()));
  }

  /** Forget the user locally, e.g. after the session expired. */
  clear(): void {
    this.currentUser.set(null);
  }
}
