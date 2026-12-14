/** Query string of the login page (full page and intercepted modal). */
export interface LoginSearchParams {
  callbackUrl?: string;
  oauth_error?: string;
  provider?: string;
  intent?: string;
  reason?: string;
  oauth_2fa?: string;
}
