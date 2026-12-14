import type { Metadata } from 'next';
import { ReactNode } from 'react';

export const metadata: Metadata = { title: 'Credentials' };

export default function ModalsLayout({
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
