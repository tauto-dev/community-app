import { nameTitle } from '@/lib/metadata';
import { ReactNode } from 'react';

export const generateMetadata = nameTitle((n) => `${n} · Credentials`);

export default async function Layout({
  children,
}: {
  children: ReactNode;
}) {
  return children;
};
