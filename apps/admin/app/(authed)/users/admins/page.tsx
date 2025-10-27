"use client";

import PageTitle from "@admin/app/(authed)/_components/page/title";
import Forbidden from "@admin/app/_components/forbidden";
import PermissionGuard from "@admin/app/_guard/permission";
import { withActivated } from "@admin/app/_hoc/withActivated";
import { Button } from "@workspace/ui/components/button";
import { PlusIcon } from "lucide-react";
import Link from "next/link";

import UserFilter from "./_components/filter";
import AdminsTable from "./_components/tables";
import { findAdminPermission } from "./permission";

const ActionButton = withActivated(({ className }: { className: string }) => {
  return (
    <div className={className}>
      <Link href="/users/admins/create">
        <Button className="w-full">
          <PlusIcon className="h-4 w-4 text-white" />
          New Admin User
        </Button>
      </Link>
    </div>
  );
});

export default function AdminsPage() {
  return (
    <div className="flex h-full flex-col gap-7">
      <PageTitle title="Admin User List" backable={false} />
      <PermissionGuard requirement={findAdminPermission} fallback={<Forbidden />}>
        <div className="flex flex-1 flex-col gap-4">
          <div className="flex flex-col items-center justify-between gap-2 sm:flex-row">
            <UserFilter className="w-full sm:w-2/3" />
            <ActionButton className="w-full sm:w-fit" />
          </div>
          <AdminsTable className="flex-1 basis-0" />
        </div>
      </PermissionGuard>
    </div>
  );
}
