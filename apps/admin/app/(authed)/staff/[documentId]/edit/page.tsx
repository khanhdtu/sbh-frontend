"use client";

import PageTitle from "@admin/app/(authed)/_components/page/title";
import Forbidden from "@admin/app/_components/forbidden";
import PermissionGuard from "@admin/app/_guard/permission";
import { useFormNavigationGuard } from "@admin/app/_hooks/use-form-navigation-guard";
import { api } from "@admin/trpc/react";
import { Card, CardContent } from "@workspace/ui/components/card";
import { LoadingSpinner } from "@workspace/ui/components/loading-spinner";
import { useParams } from "next/navigation";

import { StaffDetailForm } from "../../_components/form";
import { updatePermission } from "../../permission";

function StaffEditPageContent({ documentId }: { documentId: string }) {
  const { data, isLoading } = api.staff.getById.useQuery({
    documentId: documentId,
  });

  return (
    <Card>
      <CardContent>
        {isLoading ? (
          <LoadingSpinner size="lg" />
        ) : (
          <StaffDetailForm
            mode="update"
            defaultValues={
              data?.data
                ? {
                    id: data.data.id,
                    documentId: data.data.documentId,
                    name: data.data.name,
                    key: data.data.key,
                    isActive: data.data.isActive,
                    type: data.data.type,
                  }
                : undefined
            }
          />
        )}
      </CardContent>
    </Card>
  );
}

export default function StaffEditPage() {
  const { documentId } = useParams<{ documentId: string }>();

  const { navigateBack } = useFormNavigationGuard();

  const handleBack = () => {
    navigateBack();
  };
  return (
    <div className="flex h-full flex-col gap-7">
      <PageTitle title="Edit Staff" onBack={handleBack} />
      <PermissionGuard requirement={updatePermission} fallback={<Forbidden className="flex-1" />}>
        <StaffEditPageContent documentId={documentId} />
      </PermissionGuard>
    </div>
  );
}
