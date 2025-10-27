"use client";

import VesselCarousel from "@client/app/(unauthed)/(public)/_components/boat/vessel-list";
import { api } from "@client/trpc/react";
import { LoadingSpinner } from "@workspace/ui/components/loading-spinner";

export default function BoatPage() {
  const { data, isLoading } = api.vessel.listLatest.useQuery({
    pagination: { pageIndex: 0, pageSize: 6 },
    filters: { vesselStatus: "ACTIVATED" },
  });

  return (
    <div className="flex flex-col">
      {isLoading ? (
        <div className="flex justify-center items-center h-screen">
          <LoadingSpinner size="lg" />
        </div>
      ) : (
        <div className="py-10 px-4">
          <VesselCarousel data={data?.data ?? []} title="SIMILAR BOATS YOU MAY LIKE" />
        </div>
      )}
    </div>
  );
}
