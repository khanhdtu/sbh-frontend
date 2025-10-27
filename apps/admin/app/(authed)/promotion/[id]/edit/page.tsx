"use client";

import PageTitle from "@admin/app/(authed)/_components/page/title";
import Forbidden from "@admin/app/_components/forbidden";
import { FormHeader } from "@admin/app/_components/form-header";
import PermissionGuard from "@admin/app/_guard/permission";
import { api } from "@admin/trpc/react";
import { Card, CardContent } from "@workspace/ui/components/card";
import { LoadingSpinner } from "@workspace/ui/components/loading-spinner";
import { Tag } from "lucide-react";
import { useParams, useRouter } from "next/navigation";

import { PromotionDetailForm } from "../../_components/form";
import { updatePermission } from "../../permission";

function PromotionEditPageContent({ documentId }: { documentId: string }) {
  function normalizeVessels(input: any[]): { id: string; vesselName: string }[] {
    return input.map((item) => {
      if (item?.vessel) {
        return {
          id: item.vessel.id.toString(),
          vesselName: item.vessel.vesselName,
        };
      }
      return {
        id: item.id.toString(),
        vesselName: item.vesselName,
      };
    });
  }

  const { data, isLoading } = api.promotion.getById.useQuery({
    documentId: documentId,
  });

  const defaultValues = data?.data
    ? {
        ...data.data,
        vessel: normalizeVessels(data?.data?.vessel as any),
      }
    : undefined;

  return (
    <Card>
      <CardContent>
        {isLoading ? (
          <LoadingSpinner size="lg" />
        ) : (
          <div className="flex flex-col gap-4">
            <FormHeader icon={<Tag />} title="Promotion Information" />
            <PromotionDetailForm mode="update" defaultValues={defaultValues} />
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function PromotionEditPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const handleBack = () => {
    router.back();
  };

  return (
    <div className="flex h-full flex-col gap-7">
      <PageTitle title="Edit Promotion" onBack={handleBack} />
      <PermissionGuard requirement={updatePermission} fallback={<Forbidden className="flex-1" />}>
        <PromotionEditPageContent documentId={id} />
      </PermissionGuard>
    </div>
  );
}
