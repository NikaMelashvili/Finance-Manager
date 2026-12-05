import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { errorMessage } from '../../core/errors';

const MAX_PICTURE_BYTES = 5 * 1024 * 1024;

@Component({
  selector: 'app-signup',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="card mx-auto p-4 p-md-5" style="max-width: 28rem">
      <h1 class="h3 page-title mb-1">Create your account</h1>
      <p class="text-secondary mb-4">It takes less than a minute.</p>

      @if (error()) {
        <div class="alert alert-danger py-2" role="alert">{{ error() }}</div>
      }

      <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
        <div class="mb-3">
          <label for="email" class="form-label">Email</label>
          <input id="email" type="email" class="form-control" formControlName="email" autocomplete="email"
                 [class.is-invalid]="form.controls.email.touched && form.controls.email.invalid" />
          <div class="invalid-feedback">Enter a valid email address.</div>
        </div>
        <div class="mb-3">
          <label for="password" class="form-label">Password</label>
          <input id="password" type="password" class="form-control" formControlName="password"
                 autocomplete="new-password" aria-describedby="passwordHelp"
                 [class.is-invalid]="form.controls.password.touched && form.controls.password.invalid" />
          <div id="passwordHelp" class="form-text">At least 8 characters.</div>
          <div class="invalid-feedback">Use at least 8 characters.</div>
        </div>
        <div class="mb-4">
          <label for="picture" class="form-label">Profile picture <span class="text-secondary">(optional)</span></label>
          <div class="d-flex align-items-center gap-3">
            @if (preview()) {
              <img [src]="preview()" alt="Selected profile picture" width="48" height="48"
                   class="rounded-circle object-fit-cover" />
            }
            <input id="picture" type="file" class="form-control" accept="image/png,image/jpeg,image/gif,image/bmp"
                   (change)="onPictureSelected($event)" />
          </div>
        </div>
        <button type="submit" class="btn btn-primary w-100" [disabled]="submitting()">
          @if (submitting()) {
            <span class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>
          }
          Create account
        </button>
      </form>

      <p class="text-center text-secondary mt-4 mb-0">
        Already have an account? <a routerLink="/login">Log in</a>
      </p>
    </div>
  `,
})
export class Signup {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly submitting = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly preview = signal<string | null>(null);

  protected readonly form = inject(NonNullableFormBuilder).group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(72)]],
  });

  protected onPictureSelected(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    this.error.set(null);
    this.preview.set(null);
    if (!file) {
      return;
    }
    if (file.size > MAX_PICTURE_BYTES) {
      this.error.set('Profile picture must be smaller than 5 MB.');
      (event.target as HTMLInputElement).value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => this.preview.set(reader.result as string);
    reader.readAsDataURL(file);
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.submitting.set(true);
    this.error.set(null);

    const dataUrl = this.preview();
    this.auth
      .register({ ...this.form.getRawValue(), profilePicture: dataUrl ? dataUrl.split(',')[1] : null })
      .subscribe({
        next: () => this.router.navigate(['/records'], { queryParams: { welcome: true } }),
        error: (err) => {
          this.error.set(errorMessage(err));
          this.submitting.set(false);
        },
      });
  }
}
