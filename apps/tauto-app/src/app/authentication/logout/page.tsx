"use client";

import { Button, Center } from "@mantine/core";
import Link from "next/link";
import CenteredContainer from "@/components/ui/layout/CenteredContainer";
import Logout from "./action";
import { useTransition } from "react";
import { clearLastNamespace } from "@/lib/utils/storage";

export default function Page() {
	const [isPending, startTransition] = useTransition();

	const handleLogout = () => {
		startTransition(() => {
			// Clear the last namespace from localStorage and cookie
			clearLastNamespace();
			document.cookie = 'last_namespace=;path=/;max-age=0';
			Logout();
		});
	};

	return (
		<CenteredContainer title="Sign out of your account">
			<div className="space-y-4 md:space-y-6">
				<p className="text-center text-content-secondary">
					Are you sure you want to sign out?
				</p>
				<Center>
					<Button
						onClick={handleLogout}
						color="violet"
						loading={isPending}
						disabled={isPending}
					>
						{isPending ? "Signing out..." : "Sign out"}
					</Button>
				</Center>
			</div>

			<p className="mt-10 text-center text-sm text-content-muted">
				Changed your mind?{" "}
				<Link
					href="/core"
					className="font-semibold leading-6 text-brand-600 hover:text-brand-500"
				>
					Go back
				</Link>
			</p>
		</CenteredContainer>
	);
}
