/**
 * Safe, user-facing messages for authentication error codes returned by the
 * backend. Raw provider errors are never displayed to users.
 */

const AUTH_ERROR_MESSAGES: Record<string, string> = {
  google_not_configured:
    'Google sign-in is not configured yet. Please use email and password or contact support.',
  google_cancelled: 'Google sign-in was cancelled. You can try again anytime.',
  google_failed:
    'We could not complete Google sign-in. Please try again in a moment.',
  google_email_unverified:
    'Your Google account email is not verified. Verify it with Google and try again.',
  google_account_conflict:
    'This email is already linked to a different Google account. Sign in with your password instead.',
  account_inactive: 'This account has been disabled. Please contact support.',
  invalid_state:
    'Your Google sign-in session expired. Please start the sign-in process again.',
  session_expired: 'Your session expired. Please sign in again.',
};

export function getAuthErrorMessage(code: string | null): string | null {
  if (!code) return null;
  return AUTH_ERROR_MESSAGES[code] ?? 'Something went wrong. Please try again.';
}
