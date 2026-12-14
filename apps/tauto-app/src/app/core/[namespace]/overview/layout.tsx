import type { Metadata } from 'next';
import { ReactNode } from 'react';

export const metadata: Metadata = { title: 'Overview' };

export default function OverviewLayout({
    children,
    modal,
}: Readonly<{
    children: ReactNode,
    modal: ReactNode
}>) {
    return (
        <>
            {children}
            {modal}
        </>
    )
}
