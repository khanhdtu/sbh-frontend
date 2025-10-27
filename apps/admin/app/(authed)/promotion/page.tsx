"use client";

import Forbidden from "@admin/app/_components/forbidden";
import PermissionGuard from "@admin/app/_guard/permission";
import { withActivated } from "@admin/app/_hoc/withActivated";
import { Button } from "@workspace/ui/components/button";
import { cn } from "@workspace/ui/lib/utils";
import { PlusIcon } from "lucide-react";
import Link from "next/link";
import { ComponentPropsWithoutRef } from "react";

import PageTitle from "../_components/page/title";
import PromotionFilter from "./_components/filter";
import PromotionsTable from "./_components/tables";
import { findPermission } from "./permission";

const ActionButton = withActivated(({ className }: { className?: string }) => (
  <div className={className}>
    <Link href="/promotion/create">
      <Button className="w-full">
        <PlusIcon className="h-4 w-4 text-white" />
        New Promotion
      </Button>
    </Link>
  </div>
));

type ContentProps = ComponentPropsWithoutRef<"div">;

function PromotionsPageContent({ className, ...props }: ContentProps) {
  return (
    <div className={cn("flex flex-col gap-4", className)} {...props}>
      <div className="flex flex-col items-center justify-between gap-2 sm:flex-row">
        <PromotionFilter className="w-full sm:w-1/2" />
        <ActionButton className="flex w-full gap-2 sm:w-fit" />
      </div>
      <PromotionsTable className="flex-1 basis-0" />
    </div>
  );
}

export default function PromotionsPage() {
  return (
    <div className="flex h-full flex-col gap-7">
      <PageTitle title="Promotion List" backable={false} />
      <PermissionGuard requirement={findPermission} fallback={<Forbidden className="flex-1" />}>
        <PromotionsPageContent className="flex-1" />
      </PermissionGuard>
    </div>
  );
}
