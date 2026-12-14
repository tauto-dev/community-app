"use client";

import { ReactNode } from "react";

export default function FormWrapper({
  children,
  title,
  headerMeta,
}: {
  children: ReactNode;
  title: string;
  headerMeta?: ReactNode;
}) {
  return (
    <div className="sm:mx-auto sm:w-full sm:max-w-4xl">
      <div className="w-full bg-surface rounded-lg shadow-md dark:shadow-lg dark:shadow-black/20 border border-line transition-colors">
        <div className="p-6 space-y-4 md:space-y-6 sm:p-8">
          <h1 className="text-xl font-bold leading-tight tracking-tight text-content-primary dark:text-white md:text-2xl">
            {title}
          </h1>
          {headerMeta}
          {children}
        </div>
      </div>
    </div>
  );
}
