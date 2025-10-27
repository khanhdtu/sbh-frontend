"use client";

import { api } from "@client/trpc/react";
import { LoadingSpinner } from "@workspace/ui/components/loading-spinner";

import VesselCarousel from "../_components/boat/vessel-list";
import ServiceList from "./components/service-list";

export default function AdditionalServicesPage() {
  const { data: vesselData, isLoading: isLoadingVessel } = api.vessel.listLatest.useQuery({
    pagination: { pageIndex: 0, pageSize: 6 },
    filters: { vesselStatus: "ACTIVATED" },
  });

  const { data: services, isLoading: isLoadingServices } = api.servicePost.getServices.useQuery();

  console.log(services);

  const isLoading = isLoadingVessel || isLoadingServices;

  return (
    <div className="flex flex-col">
      {isLoading ? (
        <div className="flex justify-center items-center h-screen">
          <LoadingSpinner size="lg" />
        </div>
      ) : (
        <div className="py-10 px-4">
          <ServiceList services={services ?? []} />
          <hr className="border-t border-dashed border-gray-300 my-6 py-6" />
          <VesselCarousel data={vesselData?.data ?? []} title="GET THE BEST DEALS" />
        </div>
      )}
    </div>
  );
}
