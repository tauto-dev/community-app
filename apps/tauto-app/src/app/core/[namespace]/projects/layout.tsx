import type { Metadata } from 'next';
import { ReactNode } from 'react';

export const metadata: Metadata = { title: 'Projects' };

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
