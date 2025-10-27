"use client";

import Forbidden from "@admin/app/_components/forbidden";
import PermissionGuard from "@admin/app/_guard/permission";
import { withActivated } from "@admin/app/_hoc/withActivated";
import { Button } from "@workspace/ui/components/button";
import { cn } from "@workspace/ui/lib/utils";
import { PlusIcon } from "lucide-react";
import Link from "next/link";
import { ComponentPropsWithRef } from "react";

import PageTitle from "../_components/page/title";
import StaffFilter from "./_components/filter";
import StaffTable from "./_components/table";
import { findPermission } from "./permission";

const StaffButton = withActivated(({ className }: { className?: string }) => (
  <div className={className}>
    <Link href="/staff/create">
      <Button className="w-full">
        <PlusIcon className="h-4 w-4 text-white" />
        New Staff
      </Button>
    </Link>
  </div>
));

type ContentProps = ComponentPropsWithRef<"div">;

function StaffPageContent({ className, ...props }: ContentProps) {
  return (
    <div className={cn("flex flex-col gap-4", className)} {...props}>
      <div className="flex flex-col items-center justify-between gap-2 sm:flex-row">
        <StaffFilter className="w-full sm:w-1/2" />
        <StaffButton className="flex w-full gap-2 sm:w-fit" />
      </div>
      <StaffTable className="flex-1 basis-0" />
    </div>
  );
}

export default function EventsPage() {
  return (
    <div className="flex h-full flex-col gap-7">
      <PageTitle title="Staff List" backable={false} />
      <PermissionGuard requirement={findPermission} fallback={<Forbidden className="flex-1" />}>
        <StaffPageContent className="flex-1" />
      </PermissionGuard>
    </div>
  );
}
