import { nameTitle } from '@/lib/metadata';
import { ReactNode } from 'react';

export const generateMetadata = nameTitle((n) => `${n} · Inventories`);

export default async function Layout({
  children,
}: {
  children: ReactNode;
}) {
  return children;
};