import { HttpErrorResponse } from '@angular/common/http';

/** Turns an API error (RFC 9457 problem detail) into a sentence for the user. */
export function errorMessage(error: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (!(error instanceof HttpErrorResponse)) {
    return fallback;
  }
  if (error.status === 0) {
    return 'Cannot reach the server. Check your connection and try again.';
  }
  const body = error.error as { detail?: string; errors?: Record<string, string> } | null;
  if (body?.errors && Object.keys(body.errors).length) {
    return Object.entries(body.errors)
      .map(([field, message]) => `${humanize(field)} ${message}`)
      .join('. ');
  }
  return body?.detail ?? fallback;
}

function humanize(field: string): string {
  const words = field.replace(/([A-Z])/g, ' $1').toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}
