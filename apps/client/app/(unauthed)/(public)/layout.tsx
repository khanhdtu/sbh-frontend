import { PublicFooter } from "@client/app/_components/public-footer";
import { PublicHeader } from "@client/app/_components/public-header";
import { TailwindIndicator } from "@client/app/components/tailwind-indicator";
import type { ReactNode } from "react";

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col">
      <PublicHeader />
      {children}
      <PublicFooter />
      <TailwindIndicator />
    </div>
  );
}
