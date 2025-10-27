"use client";

import Forbidden from "@admin/app/_components/forbidden";
import PermissionGuard from "@admin/app/_guard/permission";
import { useFormNavigationGuard } from "@admin/app/_hooks/use-form-navigation-guard";
import { Card, CardContent } from "@workspace/ui/components/card";

import PageTitle from "../../_components/page/title";
import { WharfDetailForm } from "../_component/form";
import { createPermission } from "../permission";

function WharfCreatePageContent() {
  return (
    <Card>
      <CardContent>
        <WharfDetailForm mode="create" />
      </CardContent>
    </Card>
  );
}

export default function WharfCreatePage() {
  const { navigateBack } = useFormNavigationGuard();
  const handleBack = () => {
    navigateBack();
  };

  return (
    <div className="flex h-full flex-col gap-7">
      <PageTitle title="Add Wharf" onBack={handleBack} />
      <PermissionGuard requirement={createPermission} fallback={<Forbidden className="flex-1" />}>
        <WharfCreatePageContent />
      </PermissionGuard>
    </div>
  );
}
