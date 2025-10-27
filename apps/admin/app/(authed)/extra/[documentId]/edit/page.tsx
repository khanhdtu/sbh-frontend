"use client";

import PageTitle from "@admin/app/(authed)/_components/page/title";
import Forbidden from "@admin/app/_components/forbidden";
import PermissionGuard from "@admin/app/_guard/permission";
import { useFormNavigationGuard } from "@admin/app/_hooks/use-form-navigation-guard";
import { api } from "@admin/trpc/react";
import { RoleMap } from "@workspace/schemas/role";
import { Card, CardContent } from "@workspace/ui/components/card";
import { LoadingSpinner } from "@workspace/ui/components/loading-spinner";
import { useParams } from "next/navigation";

import { ExtraDetailForm } from "../../_components/form";
import { updatePermission } from "../../permission";

function ExtraEditPageContent() {
  const { documentId } = useParams<{ documentId: string }>();

  const { data, isLoading } = api.extra.getById.useQuery({
    documentId,
  });

  const { data: providers, isLoading: isLoadingProviders } = api.admin.listByRole.useQuery({
    pagination: {
      pageIndex: 0,
      pageSize: 1000,
    },
    filters: {
      // role: 2,
      // status: "activated" as const
      role: api.roles.list
        .useQuery()
        ?.data?.roles.find((role) => role.name === RoleMap.service_provider)?.id,
      status: "activated" as const,
    },
  });

  return (
    <Card>
      <CardContent>
        {isLoading || isLoadingProviders ? (
          <LoadingSpinner size="lg" />
        ) : (
          <ExtraDetailForm
            mode="update"
            defaultValues={
              data?.data
                ? {
                    id: data.data.id,
                    documentId: data.data.documentId, // Provide appropriate mapping or default value
                    extra_name: data.data.extra_name, // Provide appropriate mapping or default value
                    extra_status: data.data.extra_status, // Provide appropriate mapping or default value
                    price_model: data.data.price_model, // Provide appropriate mapping or default value
                    price: data.data.price.toString(), // Provide appropriate mapping or default value
                    providers: data.data.providers, // Provide appropriate mapping or default value
                    extraSurchargeRules: data.data.extraSurchargeRules, // extraSurchargeRules appropriate mapping or default value
                  }
                : undefined
            }
            allProviders={providers?.data || []}
          />
        )}
      </CardContent>
    </Card>
  );
}

export default function ExtraEditPage() {
  const { navigateBack } = useFormNavigationGuard();
  const handleBack = () => {
    navigateBack();
  };

  return (
    <div className="flex h-full flex-col gap-7">
      <PageTitle title="Edit Extra" onBack={handleBack} />
      <PermissionGuard requirement={updatePermission} fallback={<Forbidden className="flex-1" />}>
        <ExtraEditPageContent />
      </PermissionGuard>
    </div>
  );
}
