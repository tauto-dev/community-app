import LoginForm from "@/components/features/auth/LoginForm";
import ModalLayout from "@/components/ui/layout/Modal";
import { resolveLoginFormProps } from "@/lib/auth/login-params";
import { sanitizePostLoginRedirect } from "@/lib/auth/redirect";
import type { LoginSearchParams } from "@/types/login.types";

export default async function LoginModal({ searchParams }: { searchParams: Promise<LoginSearchParams> }) {
    const params = await searchParams;
    const formProps = await resolveLoginFormProps(params);

    return (
        <ModalLayout fallbackHref={sanitizePostLoginRedirect(params.callbackUrl)}>
            <LoginForm {...formProps} />
        </ModalLayout>
    );
}
