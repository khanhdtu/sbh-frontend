"use client";

import Forbidden from "@admin/app/_components/forbidden";
import { FormHeader } from "@admin/app/_components/form-header";
import PermissionGuard from "@admin/app/_guard/permission";
import { useFormNavigationGuard } from "@admin/app/_hooks/use-form-navigation-guard";
import { Card, CardContent } from "@workspace/ui/components/card";
import { Tag } from "lucide-react";

import PageTitle from "../../_components/page/title";
import { PromotionDetailForm } from "../_components/form";
import { createPermission } from "../permission";

function PromotionCreatePageContent() {
  return (
    <Card>
      <CardContent className="flex flex-col gap-4">
        <FormHeader icon={<Tag />} title="Promotion Information" />
        <PromotionDetailForm mode="create" />
      </CardContent>
    </Card>
  );
}

export default function PromotionCreatePage() {
  const { navigateBack } = useFormNavigationGuard();

  return (
    <div className="flex h-full flex-col gap-7">
      <PageTitle title="Add Promotion" onBack={navigateBack} />
      <PermissionGuard requirement={createPermission} fallback={<Forbidden className="flex-1" />}>
        <PromotionCreatePageContent />
      </PermissionGuard>
    </div>
  );
}
