import { HttpErrorResponse } from '@angular/common/http';

/** Turns an HTTP failure into a sentence fit to show the user. */
export function toErrorMessage(error: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (error instanceof HttpErrorResponse) {
    if (error.status === 0) return 'Cannot reach the server. Check your connection and try again.';
    const serverMessage = (error.error as { message?: unknown } | null)?.message;
    if (typeof serverMessage === 'string' && serverMessage.trim()) return serverMessage;
  }
  return fallback;
}
