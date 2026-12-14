import { nameTitle } from "@/lib/metadata";
import { ReactNode } from "react";

export const generateMetadata = nameTitle((n) => `Edit ${n}`);

export default function Layout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

