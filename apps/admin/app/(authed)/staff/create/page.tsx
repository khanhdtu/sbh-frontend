"use client";

import Forbidden from "@admin/app/_components/forbidden";
import PermissionGuard from "@admin/app/_guard/permission";
import { useFormNavigationGuard } from "@admin/app/_hooks/use-form-navigation-guard";
import { Card, CardContent } from "@workspace/ui/components/card";

import PageTitle from "../../_components/page/title";
import { StaffDetailForm } from "../_components/form";
import { createPermission } from "../permission";

function StaffCreatePageContent() {
  return (
    <Card>
      <CardContent>
        <StaffDetailForm mode="create" />
      </CardContent>
    </Card>
  );
}

export default function EventCreatePage() {
  const { navigateBack } = useFormNavigationGuard();
  const handleBack = () => {
    navigateBack();
  };

  return (
    <div className="flex h-full flex-col gap-7">
      <PageTitle title="Add Staff" onBack={handleBack} />
      <PermissionGuard requirement={createPermission} fallback={<Forbidden className="flex-1" />}>
        <StaffCreatePageContent />
      </PermissionGuard>
    </div>
  );
}
