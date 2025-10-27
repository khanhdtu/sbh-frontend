"use client";

import PageTitle from "@admin/app/(authed)/_components/page/title";
import Forbidden from "@admin/app/_components/forbidden";
import PermissionGuard from "@admin/app/_guard/permission";
import { api } from "@admin/trpc/react";
import { Button } from "@workspace/ui/components/button";
import { LoadingSpinner } from "@workspace/ui/components/loading-spinner";
import { VesselStatus } from "@workspace/ui/components/status";
import { cn } from "@workspace/ui/lib/utils";
import { ChevronLeft } from "lucide-react";
import dynamic from "next/dynamic";
import { useParams, useRouter } from "next/navigation";
import { ComponentPropsWithoutRef } from "react";

import { VesselDetailActions } from "../../_components/detail-actions";
import { detailPermission } from "../../permission";

const VesselDetail = dynamic(
  () => import("../../_components/detail/main").then((mod) => ({ default: mod.VesselDetail })),
  { ssr: false }
);

function Status({ documentId }: { documentId: string }) {
  const { data: vessel } = api.vessel.getById.useQuery({
    documentId,
  });

  if (!vessel) return null;

  return <VesselStatus status={vessel.vesselStatus} />;
}

function Actions({ documentId }: { documentId: string }) {
  const { data: vessel } = api.vessel.getById.useQuery({
    documentId,
  });

  if (!vessel) return null;

  return <VesselDetailActions vessel={vessel} />;
}

type ContentProps = {
  documentId: string;
} & ComponentPropsWithoutRef<"div">;
function Content({ documentId, className, ...props }: ContentProps) {
  const router = useRouter();

  const { data: vessel, isLoading } = api.vessel.getById.useQuery({
    documentId,
  });
  console.log("vessel", vessel);
  const back = () => {
    router.replace("/vessels");
  };

  return (
    <div className={cn("flex flex-col gap-4", className)} {...props}>
      {isLoading ? (
        <LoadingSpinner size="lg" />
      ) : vessel ? (
        <div className="flex flex-col gap-4">
          <VesselDetail vessel={vessel} />
        </div>
      ) : null}

      <div className="flex justify-end">
        <Button variant="outline" onClick={back} className="w-fit">
          <ChevronLeft className="size-4" />
          Back To List
        </Button>
      </div>
    </div>
  );
}

export default function VesselDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const back = () => {
    router.replace("/vessels");
  };

  return (
    <div className="flex h-full flex-col gap-7">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <PageTitle title="Vessel Details" onBack={back} />
          <PermissionGuard requirement={detailPermission} fallback={<Forbidden />}>
            <Status documentId={id} />
          </PermissionGuard>
        </div>
        <Actions documentId={id} />
      </div>
      <PermissionGuard requirement={detailPermission} fallback={<Forbidden className="flex-1" />}>
        <Content documentId={id} />
      </PermissionGuard>
    </div>
  );
}
