"use client";

import Forbidden from "@admin/app/_components/forbidden";
import PermissionGuard from "@admin/app/_guard/permission";
import { useCommonCode } from "@admin/app/_hooks/common-code";
import { useFormNavigationGuard } from "@admin/app/_hooks/use-form-navigation-guard";
import { CommonCodeType } from "@workspace/schemas/common-code";
import { Card, CardContent } from "@workspace/ui/components/card";
import { LoadingSpinner } from "@workspace/ui/components/loading-spinner";

import PageTitle from "../../_components/page/title";
import { EventDetailForm } from "../_components/form";
import { createPermission } from "../permission";

function EventCreatePageContent() {
  const { commonCodes: holidayTypes, isLoadingCommonCodes: isLoadingHolidayTypes } = useCommonCode(
    CommonCodeType.HOLIDAY_TYPE
  );
  const { commonCodes: eventTypes, isLoadingCommonCodes: isLoadingEventTypes } = useCommonCode(
    CommonCodeType.EVENT_TYPE
  );

  return (
    <Card>
      <CardContent>
        {isLoadingHolidayTypes || isLoadingEventTypes ? (
          <LoadingSpinner size="lg" />
        ) : (
          <EventDetailForm mode="create" eventTypes={eventTypes} holidayTypes={holidayTypes} />
        )}
      </CardContent>
    </Card>
  );
}

export default function EventCreatePage() {
  const { navigateBack } = useFormNavigationGuard();
  const handleBack = () => {
    navigateBack();
  };

  return (
    <div className="flex h-full flex-col gap-7">
      <PageTitle title="Add Event/ Public Holiday" onBack={handleBack} />
      <PermissionGuard requirement={createPermission} fallback={<Forbidden className="flex-1" />}>
        <EventCreatePageContent />
      </PermissionGuard>
    </div>
  );
}
