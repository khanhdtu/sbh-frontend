"use client";

import Forbidden from "@admin/app/_components/forbidden";
import PermissionGuard from "@admin/app/_guard/permission";
import { useFormNavigationGuard } from "@admin/app/_hooks/use-form-navigation-guard";

import PageTitle from "../../_components/page/title";
import { VesselForm } from "../_components/forms/main";
import { createPermission } from "../permission";

export default function VesselCreatePage() {
  const { navigateBack } = useFormNavigationGuard();

  return (
    <div className="flex h-full flex-col gap-7">
      <PageTitle title="Add Vessel" onBack={navigateBack} />
      <PermissionGuard requirement={createPermission} fallback={<Forbidden className="flex-1" />}>
        <VesselForm mode="create" />
      </PermissionGuard>
    </div>
  );
}
