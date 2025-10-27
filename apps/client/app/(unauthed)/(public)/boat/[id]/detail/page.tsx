"use client";

import { useFavorites } from "@client/app/_hooks/use-favorites";
import { api } from "@client/trpc/react";
import { Button } from "@workspace/ui/components/button";
import { LoadingSpinner } from "@workspace/ui/components/loading-spinner";
import { cn } from "@workspace/ui/lib/utils";
import { ChevronLeft, Heart } from "lucide-react";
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
  const { isFavorite, toggleFavorite } = useFavorites();

  const { data: vessel, isLoading } = api.vessel.getById.useQuery({
    documentId,
  });

  const { data: vesselPost, isLoading: isLoadingPost } = api.vesselPost.getByVessel.useQuery({
    documentId,
  });

  const back = () => {
    router.replace("/vessels");
  };

  const isVesselFavorite = vessel?.id ? isFavorite(vessel.id) : false;

  return (
    <div className={cn("flex flex-col gap-4 ml-10 mt-5 mr-10", className)} {...props}>
      {isLoading || isLoadingPost ? (
        <LoadingSpinner size="lg" />
      ) : vessel ? (
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-4 mt-10 mb-5">
            <h1 className="text-5xl font-bold text-red">{vessel.vesselName}</h1>
            <button
              onClick={() => {
                if (vessel.id) {
                  toggleFavorite(vessel.id);
                }
              }}
              className="w-12 h-12 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-50 transition-colors flex-shrink-0"
            >
              <Heart
                className={cn(
                  "transition-all",
                  isVesselFavorite
                    ? "text-[var(--color-red)] fill-[var(--color-red)]"
                    : "text-gray-400 hover:text-[var(--color-red)]"
                )}
                size={20}
              />
            </button>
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
