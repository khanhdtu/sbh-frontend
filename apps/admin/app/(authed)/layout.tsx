"use client";

import { UnsavedChangesAlert } from "@admin/app/_components/unsaved-changes-alert";
import { ReactNode } from "react";

import { Navbar } from "./_components/navbar/navbar";

export default function AuthedLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Navbar className="shrink-0" />
      <div className="mx-4 mb-4 mt-8 flex-1 pb-12 sm:mx-16 sm:mt-20">{children}</div>
      <UnsavedChangesAlert />
    </>
  );
}
