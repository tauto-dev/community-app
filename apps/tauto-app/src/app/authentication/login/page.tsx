import type { Metadata } from "next";
import LoginForm from "@/components/features/auth/LoginForm";
import InstanceBranding from "@/components/features/branding/InstanceBranding";
import CenteredContainer from "@/components/ui/layout/CenteredContainer";
import { cookies } from "next/headers";
import { config } from "@/config/app.config";
import { getApiConfig } from "@/lib/api/root-config";
import { instanceBrandLogo } from "@/lib/branding";
import { resolveLoginFormProps } from "@/lib/auth/login-params";
import { decryptToken } from "@/lib/auth/token-crypto";
import { inAuthPopup, popupDonePath } from "@/lib/auth/popup";
import { redirect } from "next/navigation";
import type { OAuthTwoFactorChallenge } from "@/types/two-factor.types";
import type { LoginSearchParams } from "@/types/login.types";

/** The 2FA challenge the OAuth finish route parked in its encrypted cookie, if any. */
async function readOAuthTwoFactorChallenge(): Promise<OAuthTwoFactorChallenge | undefined> {
  const raw = await decryptToken((await cookies()).get(config.auth.cookieNames.oauth2fa)?.value);
  if (!raw) return undefined;
  try {
    return JSON.parse(raw) as OAuthTwoFactorChallenge;
  } catch {
    return undefined;
  }
}

export const metadata: Metadata = {
  title: "Sign in",
  alternates: { canonical: "/authentication/login" },
  robots: { index: false, follow: false },
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<LoginSearchParams>;
}) {
  const params = await searchParams;
  const { oauth_2fa } = params;

  // A popup sign-in that failed lands here (the API's oauth_error redirect, or
  // the tenant SSO callback without a session): show this page in the opener
  // tab, not in the popup.
  if (await inAuthPopup()) {
    const query = new URLSearchParams(
      Object.entries(params).filter(
        (entry): entry is [string, string] => typeof entry[1] === "string",
      ),
    ).toString();
    redirect(popupDonePath(query ? `/authentication/login?${query}` : "/authentication/login"));
  }

  const formProps = await resolveLoginFormProps(params);

  // Google/GitHub sign-in that still needs the TOTP step (see oauth/finish).
  const oauthChallenge = oauth_2fa ? await readOAuthTwoFactorChallenge() : undefined;

  return (
    <CenteredContainer logoRedirectionPath="/" {...instanceBrandLogo(await getApiConfig())}>
      <InstanceBranding />
      <LoginForm
        {...formProps}
        initialTwoFaChallenge={
          oauthChallenge && {
            requires_2fa: true,
            requires_2fa_setup: false,
            partial_token: oauthChallenge.partial_token,
            username: oauthChallenge.username,
            callbackUrl: oauthChallenge.redirect,
          }
        }
      />
    </CenteredContainer>
  );
}
