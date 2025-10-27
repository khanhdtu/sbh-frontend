"use client";

import PageTitle from "@admin/app/(authed)/_components/page/title";
import Forbidden from "@admin/app/_components/forbidden";
import { FormHeader } from "@admin/app/_components/form-header";
import PermissionGuard from "@admin/app/_guard/permission";
import { useFormNavigationGuard } from "@admin/app/_hooks/use-form-navigation-guard";
import { Card, CardContent } from "@workspace/ui/components/card";
import { Tag } from "lucide-react";

import WithActivatedCateringSubMenuDetailForm from "../_components/form";
import { createPermission } from "../permission";

function CreateContent() {
  return (
    <Card>
      <CardContent>
        <FormHeader icon={<Tag />} title="General Information" />
        <WithActivatedCateringSubMenuDetailForm mode="create" />
      </CardContent>
    </Card>
  );
}

export default function CreatePage() {
  const { navigateBack } = useFormNavigationGuard();

  return (
    <div className="flex flex-col gap-7 h-full">
      <PageTitle title="Add Menu/ Sub-Menu" onBack={navigateBack} />
      <PermissionGuard requirement={createPermission} fallback={<Forbidden className="flex-1" />}>
        <CreateContent />
      </PermissionGuard>
    </div>
  );
}
