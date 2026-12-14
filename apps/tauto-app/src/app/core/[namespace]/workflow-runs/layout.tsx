import type { ReactNode } from "react";

/** A workflow run page, and a play run over it in a modal (parallel route, as the other resources). */
export default function WorkflowRunsLayout({ children, modal }: Readonly<{ children: ReactNode; modal: ReactNode }>) {
  return (
    <>
      {children}
      {modal}
    </>
  );
}
