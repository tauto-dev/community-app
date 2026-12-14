import type { Metadata } from "next";
import { isAccent } from "@tauto/ui/theme";
import { Suspense } from "react";
import { Group, Loader, Paper, Text } from "@mantine/core";
import MinimalFrame from "@/components/ui/layout/MinimalFrame";
import { getSession } from "@/lib/auth/session";
import { tokenApi } from "@/lib/api/token.api";
import { APITokensSection } from "@/components/features/api-tokens/APITokensSection";
import { getMcpServerUrl } from "@/lib/mcp-url";
import { getApiConfig } from "@/lib/api/root-config";
import { instanceBrandLogo } from "@/lib/branding";
import { isCommunity } from "@/lib/edition";
import AccountPageClient from "./AccountPageClient";
import type { RunOutcome } from "@/server/actions/preferences.actions";
import { getSessionStatus } from "@/server/actions/session-status.actions";
import { rootApi } from "@/lib/api/fetcher";
import { ROOT_API_ENDPOINTS } from "@/config/constants";
import { getOAuthProviders } from "@/server/actions/oauth.actions";
import { get2faStatus } from "@/server/actions/two-factor.actions";
import { createServerLogger } from '@/lib/logger/server';

export const metadata: Metadata = { title: "My account" };

const logger = createServerLogger('account-page');

export const dynamic = 'force-dynamic';

async function APITokensContent() {
	try {
		const [tokensResponse, namespacesResponse] = await Promise.all([
			tokenApi.list(),
			tokenApi.getNamespaces(),
		]);
		const namespaces = namespacesResponse?.namespaces ?? [];

		return (
			<APITokensSection
				initialTokens={tokensResponse?.data ?? []}
				namespaces={namespaces}
			/>
		);
	} catch (error) {
		if (error instanceof Error && error.message.includes('NEXT_REDIRECT')) {
			throw error;
		}
		logger.error({ error: String(error) }, 'failed to load API tokens');
		return (
			<Paper withBorder p="lg" radius="md">
				<Text c="red" size="sm">Failed to load API tokens. Please try again later.</Text>
			</Paper>
		);
	}
}

export default async function AccountPage({
	searchParams,
}: {
	searchParams: Promise<{ section?: string }>;
}) {
	const [{ section }, session] = await Promise.all([searchParams, getSession()]);
	const rawUsername = (session.username || "User").trim();
	const username = rawUsername.replace(/^['"]+|['"]+$/g, "");
	const initial = username.charAt(0).toUpperCase();

	// Fetch session status, tokens, user profile, and 2FA status in parallel
	const [sessionStatus, tokensContent, userProfile, twoFactorStatus, apiConfig] = await Promise.all([
		getSessionStatus(),
		Promise.resolve(
			<Suspense fallback={
				<Group justify="center" py="xl">
					<Loader size="sm" />
				</Group>
			}>
				<APITokensContent />
			</Suspense>
		),
		rootApi.get<{ has_local_password: boolean; ui_preferences?: { accentTheme?: unknown; notifyMyRuns?: unknown } }>(ROOT_API_ENDPOINTS.USERS_ME).catch((err) => {
			logger.warn({ err: String(err) }, 'failed to fetch /users/me for has_local_password');
			return null;
		}),
		get2faStatus(),
		getApiConfig(),
	]);

	const hasLocalPassword = userProfile?.res?.has_local_password ?? true;
	const community = isCommunity(apiConfig);
	// Only worth a request where the hint can show.
	const instanceSsoHint =
		community && hasLocalPassword && (await getOAuthProviders()).some((p) => p.provider_type === 'oidc');
	const savedAccent = userProfile?.res?.ui_preferences?.accentTheme;
	const notifyMyRuns = userProfile?.res?.ui_preferences?.notifyMyRuns;
	const savedRunNotifications = Array.isArray(notifyMyRuns)
		? notifyMyRuns.filter((o): o is RunOutcome => o === 'failed' || o === 'succeeded' || o === 'cancelled')
		: [];

	return (
		<MinimalFrame brandLogo={instanceBrandLogo(apiConfig)}>
			<AccountPageClient
				username={username}
				initial={initial}
				tokensContent={tokensContent}
				sessionStatus={sessionStatus}
				hasLocalPassword={hasLocalPassword}
				community={community}
				instanceSsoHint={instanceSsoHint}
				savedAccent={isAccent(savedAccent) ? savedAccent : null}
				savedRunNotifications={savedRunNotifications}
				twoFactorStatus={twoFactorStatus}
				mcpUrl={getMcpServerUrl()}
				openSection={section}
			/>
		</MinimalFrame>
	);
}
