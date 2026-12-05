import { HttpErrorResponse } from '@angular/common/http';
import { errorMessage } from './errors';

describe('errorMessage', () => {
  it('uses the problem detail from the API', () => {
    const error = new HttpErrorResponse({ status: 409, error: { detail: 'Email taken.' } });
    expect(errorMessage(error)).toBe('Email taken.');
  });

  it('lists field validation errors in plain words', () => {
    const error = new HttpErrorResponse({
      status: 400,
      error: { detail: 'Some fields are invalid.', errors: { monthlyEssentials: 'must not be null' } },
    });
    expect(errorMessage(error)).toBe('Monthly essentials must not be null');
  });

  it('explains network failures', () => {
    expect(errorMessage(new HttpErrorResponse({ status: 0 }))).toContain('Cannot reach the server');
  });

  it('falls back for unknown errors', () => {
    expect(errorMessage(new Error('boom'), 'Fallback')).toBe('Fallback');
  });
});
