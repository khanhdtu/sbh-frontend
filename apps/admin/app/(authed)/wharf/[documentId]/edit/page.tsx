"use client";

import PageTitle from "@admin/app/(authed)/_components/page/title";
import Forbidden from "@admin/app/_components/forbidden";
import PermissionGuard from "@admin/app/_guard/permission";
import { useFormNavigationGuard } from "@admin/app/_hooks/use-form-navigation-guard";
import { api } from "@admin/trpc/react";
import { Card, CardContent } from "@workspace/ui/components/card";
import { LoadingSpinner } from "@workspace/ui/components/loading-spinner";
import { useParams } from "next/navigation";

import { WharfDetailForm } from "../../_component/form";
import { updatePermission } from "../../permission";

function WharfEditPageContent() {
  const { documentId } = useParams<{ documentId: string }>();

  const { data, isLoading } = api.wharves.getById.useQuery({
    documentId,
  });

  return (
    <Card>
      <CardContent>
        {isLoading ? (
          <LoadingSpinner size="lg" />
        ) : (
          <WharfDetailForm
            mode="update"
            defaultValues={
              data?.data
                ? {
                    id: data.data.id,
                    documentId: data.data.documentId,
                    displayName: data.data.displayName,
                    lat: data.data.lat,
                    lon: data.data.lon,
                    description: data.data.description,
                    media: data.data.media,
                  }
                : undefined
            }
          />
        )}
      </CardContent>
    </Card>
  );
}

export default function WharfEditPage() {
  const { navigateBack } = useFormNavigationGuard();
  const handleBack = () => {
    navigateBack();
  };

  return (
    <div className="flex h-full flex-col gap-7">
      <PageTitle title="Edit Wharf" onBack={handleBack} />
      <PermissionGuard requirement={updatePermission} fallback={<Forbidden className="flex-1" />}>
        <WharfEditPageContent />
      </PermissionGuard>
    </div>
  );
}
