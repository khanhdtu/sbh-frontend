"use client";

import Forbidden from "@admin/app/_components/forbidden";
import PermissionGuard from "@admin/app/_guard/permission";
import { withActivated } from "@admin/app/_hoc/withActivated";
import { Button } from "@workspace/ui/components/button";
import { cn } from "@workspace/ui/lib/utils";
import { PlusIcon } from "lucide-react";
import Link from "next/link";
import { ComponentPropsWithoutRef } from "react";

import PageTitle from "../../_components/page/title";
import CateringSubMenuFilter from "./_components/filter";
import CateringSubMenuTable from "./_components/tables";
import { findPermission } from "./permission";

const ActionButton = withActivated(({ className }: { className: string }) => {
  return (
    <div className={className}>
      <Link className="w-full sm:w-fit" href="/menus/catering-sub-menu/create">
        <Button className="w-full">
          <PlusIcon className="h-4 w-4 text-white" />
          New Menu
        </Button>
      </Link>
    </div>
  );
});

type Props = ComponentPropsWithoutRef<"div">;
function CateringSubMenuPageContent({ className, ...props }: Props) {
  return (
    <div className={cn("flex flex-col gap-4", className)} {...props}>
      <div className="flex flex-col items-center justify-between gap-2 sm:flex-row">
        <CateringSubMenuFilter className="w-full sm:w-1/2" />
        <ActionButton className="w-full sm:w-fit" />
      </div>
      <CateringSubMenuTable className="flex-1 basis-0" />
    </div>
  );
}

export default function CateringSubMenuPage() {
  return (
    <div className="flex h-full flex-col gap-7">
      <PageTitle title="Catering Sub-Menu List" backable={false} />
      <PermissionGuard requirement={findPermission} fallback={<Forbidden className="flex-1" />}>
        <CateringSubMenuPageContent className="flex-1" />
      </PermissionGuard>
    </div>
  );
}
