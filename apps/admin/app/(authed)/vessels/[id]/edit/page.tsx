"use client";

import PageTitle from "@admin/app/(authed)/_components/page/title";
import Forbidden from "@admin/app/_components/forbidden";
import PermissionGuard from "@admin/app/_guard/permission";
import { useFormNavigationGuard } from "@admin/app/_hooks/use-form-navigation-guard";
import { api } from "@admin/trpc/react";
import { LoadingSpinner } from "@workspace/ui/components/loading-spinner";
import { useParams } from "next/navigation";
import { v4 as uuidv4 } from "uuid";

import { VesselForm } from "../../_components/forms/main";
import { updatePermission } from "../../permission";

function VesselEditPageContent({ documentId }: { documentId: string }) {
  const { data: vessel, isLoading } = api.vessel.getById.useQuery({
    documentId,
  });

  return isLoading ? (
    <LoadingSpinner size="lg" />
  ) : (
    <VesselForm
      mode="update"
      defaultValues={{
        ...vessel!,
        hourlyRateRules: vessel?.hourlyRateRules?.map((rule) => ({
          ...rule,
          id: rule.id?.toString() || uuidv4(),
        })),
        wharfFeeRules: vessel?.wharfFeeRules?.map((rule) => ({
          ...rule,
          id: rule.id?.toString() || uuidv4(),
        })),
        minimumSubTotals: vessel?.minimumSubTotals?.map((rule) => ({
          ...rule,
          id: rule.id?.toString() || uuidv4(),
        })),
      }}
    />
  );
}

export default function VesselEditPage() {
  const { id } = useParams<{ id: string }>();

  const { navigateBack } = useFormNavigationGuard();

  return (
    <div className="flex h-full flex-col gap-7">
      <PageTitle title="Edit Vessel" onBack={navigateBack} />
      <PermissionGuard requirement={updatePermission} fallback={<Forbidden className="flex-1" />}>
        <VesselEditPageContent documentId={id} />
      </PermissionGuard>
    </div>
  );
}
