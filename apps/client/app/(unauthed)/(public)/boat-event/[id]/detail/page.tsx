"use client";

import { api } from "@client/trpc/react";
import { Button } from "@workspace/ui/components/button";
import { LoadingSpinner } from "@workspace/ui/components/loading-spinner";
import { cn } from "@workspace/ui/lib/utils";
import { ChevronLeft } from "lucide-react";
import dynamic from "next/dynamic";
import { useParams, useRouter } from "next/navigation";
import { ComponentPropsWithoutRef } from "react";

const VesselDetail = dynamic(
  () =>
    import("../../_components/detail/main").then((mod) => ({
      default: mod.VesselClientDetail,
    })),
  { ssr: false }
);

type ContentProps = {
  documentId: string;
} & ComponentPropsWithoutRef<"div">;
function Content({ documentId, className, ...props }: ContentProps) {
  const router = useRouter();

  const { data: vessel, isLoading } = api.vessel.getById.useQuery({
    documentId,
  });

  const { data: vesselPost, isLoading: isLoadingPost } = api.vesselPost.getByVessel.useQuery({
    documentId,
  });

  const back = () => {
    router.replace("/vessels");
  };

  return (
    <div className={cn("flex flex-col gap-4 ml-10 mt-5 mr-10", className)} {...props}>
      {isLoading || isLoadingPost ? (
        <LoadingSpinner size="lg" />
      ) : vessel ? (
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-4 mt-10 mb-5">
            <h1 className="text-5xl font-bold text-red">{vessel.vesselName}</h1>
          </div>
          <VesselDetail vessel={vessel} vesselPost={vesselPost} />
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

  return (
    <div className="flex h-full flex-col gap-7">
      <Content documentId={id} />
    </div>
  );
}
