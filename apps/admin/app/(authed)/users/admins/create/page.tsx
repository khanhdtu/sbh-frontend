"use client";

import PageTitle from "@admin/app/(authed)/_components/page/title";
import Forbidden from "@admin/app/_components/forbidden";
import PermissionGuard from "@admin/app/_guard/permission";
import { useFormNavigationGuard } from "@admin/app/_hooks/use-form-navigation-guard";
import { Card, CardContent } from "@workspace/ui/components/card";

import { AdminDetailForm } from "../_components/form";
import { createPermission } from "../permission";

function UserCreatePageContent() {
  return (
    <Card>
      <CardContent>
        <AdminDetailForm mode="create" />
      </CardContent>
    </Card>
  );
}

export default function UserCreatePage() {
  const { navigateBack } = useFormNavigationGuard();

  return (
    <div className="flex h-full flex-col gap-7">
      <PageTitle title="Add Admin User" onBack={navigateBack} />
      <PermissionGuard requirement={createPermission} fallback={<Forbidden className="flex-1" />}>
        <UserCreatePageContent />
      </PermissionGuard>
    </div>
  );
}
