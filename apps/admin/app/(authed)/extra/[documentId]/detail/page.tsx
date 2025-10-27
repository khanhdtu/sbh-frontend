"use client";

import PageTitle from "@admin/app/(authed)/_components/page/title";
import Forbidden from "@admin/app/_components/forbidden";
import { FormHeader } from "@admin/app/_components/form-header";
import PermissionGuard from "@admin/app/_guard/permission";
import { api } from "@admin/trpc/react";
import { computeExtraStatus } from "@workspace/schemas/extra";
import { Button } from "@workspace/ui/components/button";
import { Card, CardContent } from "@workspace/ui/components/card";
import { LoadingSpinner } from "@workspace/ui/components/loading-spinner";
import { UserStatus } from "@workspace/ui/components/status";
import { ChevronLeft, LayoutGrid } from "lucide-react";
import { useParams } from "next/navigation";
import { useRouter } from "next/navigation";

import { ExtraDetail } from "../../_components/detail";
import { ExtraDetailActions } from "../../_components/detail-actions";
import { findOnePermission, updatePermission } from "../../permission";

function ExtraDetailPageContent({ documentId }: { documentId: string }) {
  const router = useRouter();

  const { data: extra, isLoading } = api.extra.getById.useQuery({
    documentId: documentId,
  });

  const back = () => {
    router.replace("/extra");
  };

  return (
    <div className="flex flex-col gap-4">
      <Card>
        <CardContent>
          {isLoading ? (
            <LoadingSpinner size="lg" />
          ) : extra ? (
            <div className="flex flex-col gap-4">
              <FormHeader title="Extra Information" icon={<LayoutGrid />} />
              <ExtraDetail extra={extra.data} />
            </div>
          ) : null}
        </CardContent>
      </Card>
      <div className="flex justify-end">
        <Button variant="outline" onClick={back} className="w-fit">
          <ChevronLeft className="size-4" />
          Back To List
        </Button>
      </div>
    </div>
  );
}

function Status({ documentId }: { documentId: string }) {
  const { data: extra } = api.extra.getById.useQuery({
    documentId,
  });

  if (!extra) return null;

  return <UserStatus status={computeExtraStatus(extra?.data)} />;
}

export default function ClientDetailPage() {
  const { documentId } = useParams<{ documentId: string }>();

  const router = useRouter();

  const back = () => {
    router.back();
  };

  return (
    <div className="flex flex-col gap-7">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <PageTitle title="Extra Details" onBack={back} />
          <PermissionGuard requirement={findOnePermission}>
            <Status documentId={documentId} />
          </PermissionGuard>
        </div>

        <PermissionGuard requirement={updatePermission}>
          <ExtraDetailActions documentId={documentId} />
        </PermissionGuard>
      </div>
      <PermissionGuard requirement={findOnePermission} fallback={<Forbidden className="flex-1" />}>
        <ExtraDetailPageContent documentId={documentId} />
      </PermissionGuard>
    </div>
  );
}
