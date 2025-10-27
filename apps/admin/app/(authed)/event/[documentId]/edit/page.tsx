"use client";

import PageTitle from "@admin/app/(authed)/_components/page/title";
import Forbidden from "@admin/app/_components/forbidden";
import PermissionGuard from "@admin/app/_guard/permission";
import { useCommonCode } from "@admin/app/_hooks/common-code";
import { useFormNavigationGuard } from "@admin/app/_hooks/use-form-navigation-guard";
import { api } from "@admin/trpc/react";
import { CommonCodeType } from "@workspace/schemas/common-code";
import { Card, CardContent } from "@workspace/ui/components/card";
import { LoadingSpinner } from "@workspace/ui/components/loading-spinner";
import { useParams } from "next/navigation";

import { EventDetailForm } from "../../_components/form";
import { updatePermission } from "../../permission";

function EventEditPageContent({ documentId }: { documentId: string }) {
  const { data, isLoading } = api.event.getById.useQuery({
    documentId: documentId,
  });
  const { commonCodes: holidayTypes, isLoadingCommonCodes: isLoadingHolidayTypes } = useCommonCode(
    CommonCodeType.HOLIDAY_TYPE
  );
  const { commonCodes: eventTypes, isLoadingCommonCodes: isLoadingEventTypes } = useCommonCode(
    CommonCodeType.EVENT_TYPE
  );

  return (
    <Card>
      <CardContent>
        {isLoading || isLoadingHolidayTypes || isLoadingEventTypes ? (
          <LoadingSpinner size="lg" />
        ) : (
          <EventDetailForm
            mode="update"
            defaultValues={
              data?.data
                ? {
                    id: data.data.id,
                    documentId: data.data.documentId, // Provide appropriate mapping or default value
                    type: data.data.type, // Provide appropriate mapping or default value
                    year: data.data.year.toString(), // Provide appropriate mapping or default value
                    event_name: data.data.event_name, // Provide appropriate mapping or default value
                    start_date: data.data.start_date, // Provide appropriate mapping or default value
                    end_date: data.data.end_date, // Provide appropriate mapping or default value
                    event: data.data.event, // Provide appropriate mapping or default value
                  }
                : undefined
            }
            eventTypes={eventTypes}
            holidayTypes={holidayTypes}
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
