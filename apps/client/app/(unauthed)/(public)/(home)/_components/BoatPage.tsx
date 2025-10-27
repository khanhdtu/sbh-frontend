"use client";

import VesselCarousel from "@client/app/(unauthed)/(public)/_components/boat/vessel-list";
import { api } from "@client/trpc/react";
import { LoadingSpinner } from "@workspace/ui/components/loading-spinner";

export default function BoatPage() {
  const { data, isLoading } = api.vessel.getListOnHomePage.useQuery();

  return (
    <div className="flex flex-col">
      {isLoading ? (
        <div className="flex justify-center items-center h-screen">
          <LoadingSpinner size="lg" />
        </div>
      ) : (
        <div className="2xl:p-15">
          <VesselCarousel data={data?.data ?? []} title="FEATURED PRIVATE CHARTER VESSELS" />
        </div>
      )}
    </div>
  );
}
