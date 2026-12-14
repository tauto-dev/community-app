import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = { title: "Workflows" };

/** The list, and a workflow or a new one in a modal over it (parallel route, as the other resources). */
export default function WorkflowsLayout({ children, modal }: Readonly<{ children: ReactNode; modal: ReactNode }>) {
  return (
    <>
      {children}
      {modal}
    </>
  );
}
