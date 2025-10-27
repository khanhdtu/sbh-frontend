"use client";

import Forbidden from "@admin/app/_components/forbidden";
import PermissionGuard from "@admin/app/_guard/permission";
import { useFormNavigationGuard } from "@admin/app/_hooks/use-form-navigation-guard";
import { api } from "@admin/trpc/react";
import { RoleMap } from "@workspace/schemas/role";
import { Card, CardContent } from "@workspace/ui/components/card";
import { LoadingSpinner } from "@workspace/ui/components/loading-spinner";

import PageTitle from "../../_components/page/title";
import { ExtraDetailForm } from "../_components/form";
import { createPermission } from "../permission";

function ExtraCreatePageContent() {
  const { data: providers, isLoading: isLoadingProviders } = api.admin.listByRole.useQuery({
    pagination: {
      pageIndex: 0,
      pageSize: 1000,
    },
    filters: {
      role: api.roles.list
        .useQuery()
        ?.data?.roles.find((role) => role.name === RoleMap.service_provider)?.id,
      status: "activated" as const,
    },
  });

  return (
    <Card>
      <CardContent>
        {isLoadingProviders ? (
          <LoadingSpinner size="lg" />
        ) : (
          <ExtraDetailForm mode="create" allProviders={providers?.data ?? []} />
        )}
      </CardContent>
    </Card>
  );
}

export default function ExtraCreatePage() {
  const { navigateBack } = useFormNavigationGuard();
  const handleBack = () => {
    navigateBack();
  };

  return (
    <div className="flex h-full flex-col gap-7">
      <PageTitle title="Add Extras" onBack={handleBack} />
      <PermissionGuard requirement={createPermission} fallback={<Forbidden className="flex-1" />}>
        <ExtraCreatePageContent />
      </PermissionGuard>
    </div>
  );
}
