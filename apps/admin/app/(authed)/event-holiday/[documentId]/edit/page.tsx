"use client";

import PageTitle from "@admin/app/(authed)/_components/page/title";
import Forbidden from "@admin/app/_components/forbidden";
import PermissionGuard from "@admin/app/_guard/permission";
import { useFormNavigationGuard } from "@admin/app/_hooks/use-form-navigation-guard";
import { api } from "@admin/trpc/react";
import { Card, CardContent } from "@workspace/ui/components/card";
import { LoadingSpinner } from "@workspace/ui/components/loading-spinner";
import { useParams } from "next/navigation";

import { EventDetailForm } from "../../_components/form";
import { updatePermission } from "../../permission";

function EventEditPageContent({ documentId }: { documentId: string }) {
  const { data, isLoading } = api.eventHoliday.getById.useQuery({
    documentId: documentId,
  });

  return (
    <Card>
      <CardContent>
        {isLoading ? (
          <LoadingSpinner size="lg" />
        ) : (
          <EventDetailForm
            mode="update"
            defaultValues={
              data?.data
                ? {
                    id: data.data.id,
                    documentId: data.data.documentId,
                    type: data.data.type,
                    name: data.data.name,
                    datetimes:
                      data.data.datetimes?.map((d) => ({
                        startDate: d.startDate,
                        endDate: d.endDate,
                      })) ?? [],
                    isActive: data.data.isActive,
                  }
                : undefined
            }
          />
        )}
      </CardContent>
    </Card>
  );
}

export default function EventEditPage() {
  const { documentId } = useParams<{ documentId: string }>();

  const { navigateBack } = useFormNavigationGuard();

  const handleBack = () => {
    navigateBack();
  };
  return (
    <div className="flex h-full flex-col gap-7">
      <PageTitle title="Edit Event" onBack={handleBack} />
      <PermissionGuard requirement={updatePermission} fallback={<Forbidden className="flex-1" />}>
        <EventEditPageContent documentId={documentId} />
      </PermissionGuard>
    </div>
  );
}
