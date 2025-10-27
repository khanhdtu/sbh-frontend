"use client";

import { AdminLogo } from "@client/app/_components/logo/logo";
import { useToken } from "@client/app/_hooks/session";
import { redirect } from "next/navigation";
import { Suspense } from "react";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  const token = useToken();

  if (token) {
    return redirect("/");
  }

  return (
    <Suspense>
      <div className="flex min-h-screen items-center justify-center">
        <div className="relative">
          <AdminLogo className="-top-18 absolute left-0" />
          <div className="w-[500px] px-4 sm:px-0">{children}</div>
        </div>
      </div>
    </Suspense>
  );
}
