'use client'

import { AnimatePresence, LazyMotion, domAnimation, m } from "framer-motion";
import MinimalFrame from "@/components/ui/layout/MinimalFrame";
import NamespaceForm from "@/components/features/entity/forms/Namespace";

/**
 * Rendered on /core when no last-namespace redirect applies.
 * Middleware (src/proxy.ts) redirects server-side from the last_namespace
 * cookie before this ever mounts, so reaching here means there is no known
 * namespace to send the user to — show the selector.
 */
export default function CorePageClient() {
    return (
        <MinimalFrame>
            <LazyMotion features={domAnimation} strict>
            <AnimatePresence mode="wait">
                <m.div
                    key="selector"
                    initial={{ opacity: 0, y: 20, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ type: 'spring', stiffness: 260, damping: 24, delay: 0.05 }}
                >
                    <NamespaceForm />
                </m.div>
            </AnimatePresence>
            </LazyMotion>
        </MinimalFrame>
    );
}
