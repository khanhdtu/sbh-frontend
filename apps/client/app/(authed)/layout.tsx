"use client";

import { PublicFooter } from "@client/app/_components/public-footer";
import { PublicHeader } from "@client/app/_components/public-header";
import { TailwindIndicator } from "@client/app/components/tailwind-indicator";
import { Card, CardContent } from "@workspace/ui/components/card";
import type { ReactNode } from "react";

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col">
      <PublicHeader />
      <Card className="bg-gray-100">
        <CardContent>{children}</CardContent>
      </Card>
      <PublicFooter />
      <TailwindIndicator />
    </div>
  );
}
