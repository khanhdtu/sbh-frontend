"use client";

import VesselCarousel from "@client/app/(unauthed)/(public)/_components/boat/vessel-list";
import { useMediaQuery } from "@client/app/utils/useMediaQuery";
import { api } from "@client/trpc/react";
import { LoadingSpinner } from "@workspace/ui/components/loading-spinner";
import { cn } from "@workspace/ui/lib/utils";

export default function OtherBoatPage() {
  const { data, isLoading } = api.vessel.listLatest.useQuery({
    pagination: { pageIndex: 0, pageSize: 3 },
    filters: { vesselStatus: "ACTIVATED" },
  });

  const { isXs } = useMediaQuery();

  return (
    <div className="flex flex-col">
      {isLoading ? (
        <div className="flex justify-center items-center h-screen">
          <LoadingSpinner size="lg" />
        </div>
      ) : (
        <div className={cn("p-17", isXs && "p-0")}>
          <VesselCarousel data={data?.data ?? []} title="OTHER OPTIONS (3)" isRequest={true} />
        </div>
      )}
    </div>
  );
}
