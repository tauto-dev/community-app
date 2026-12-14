import type { Metadata } from "next";
import { ReactNode } from "react";

export const metadata: Metadata = { title: "Namespaces" };

export default function NamespacesLayout({
  children,
  modal,
}: Readonly<{
  children: ReactNode;
  modal: ReactNode;
}>) {
  return (
    <div>
      {children}
      {modal}
    </div>
  );
}
