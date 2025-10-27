"use client";

import { api } from "@client/trpc/react";
import { LoadingSpinner } from "@workspace/ui/components/loading-spinner";

import VesselCarousel from "../_components/boat/vessel-list";
import EventList from "./components/event-list";

export default function EventsPage() {
  const { data: vesselData, isLoading: isLoadingVessel } = api.vessel.listLatest.useQuery({
    pagination: { pageIndex: 0, pageSize: 6 },
    filters: { vesselStatus: "ACTIVATED" },
  });

  const { data: events, isLoading: isLoadingEvents } = api.eventPost.getEvents.useQuery();

  const isLoading = isLoadingVessel || isLoadingEvents;

  return (
    <div className="flex flex-col">
      {isLoading ? (
        <div className="flex justify-center items-center h-screen">
          <LoadingSpinner size="lg" />
        </div>
      ) : (
        <div className="py-10 px-4">
          <EventList events={events ?? []} />
          <VesselCarousel data={vesselData?.data ?? []} title="GET THE BEST DEALS" />
        </div>
      )}
    </div>
  );
}
