import { redirect } from 'next/navigation';

/**
 * The registration flow is unified with the login page.
 * The intent=register param ensures the page shows "Create your account" copy
 * and surfaces OIDC / OTP as primary paths.
 */
export default function RegisterPage() {
  redirect('/authentication/login?intent=register');
}
