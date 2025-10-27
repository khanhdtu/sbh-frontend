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
import VesselFilter from "./_components/filter";
import VesselsTable from "./_components/table";
import { findPermission } from "./permission";

function ActionButton({ className }: { className?: string }) {
  return (
    <div className={cn(className)}>
      <Link href="/vessels/create">
        <Button className="w-full">
          <PlusIcon className="h-4 w-4 text-white" />
          New Vessel
        </Button>
      </Link>
    </div>
  );
}

const WithActivatedActionButton = withActivated(ActionButton);

type VesselsPageContentProps = ComponentPropsWithoutRef<"div">;
function VesselsPageContent({ className, ...props }: VesselsPageContentProps) {
  return (
    <div className={cn("flex flex-col gap-4 h-full", className)} {...props}>
      <div className="flex flex-col items-center justify-between gap-2 sm:flex-row">
        <VesselFilter className="w-full sm:w-1/2" />
        <WithActivatedActionButton className="flex w-full gap-2 sm:w-fit" />
      </div>
      <VesselsTable className="flex-1 basis-0" />
    </div>
  );
}

export default function VesselsPage() {
  return (
    <div className="flex h-full flex-col gap-7">
      <PageTitle title="Vessels List" backable={false} />
      <PermissionGuard requirement={findPermission} fallback={<Forbidden className="flex-1" />}>
        <VesselsPageContent />
      </PermissionGuard>
    </div>
  );
}
