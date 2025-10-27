import { api } from "@client/trpc/react";

import { type ZEvent } from "../bookings/_schemas/z-event";

interface UseEventsReturn {
  events: ZEvent[];
  isLoading: boolean;
  error: Error | null;
  refetch: () => void;
}

export function useEvents(): UseEventsReturn {
  const { data, isLoading, error, refetch } = api.eventHoliday.list.useQuery({
    filters: {
      // Only use valid filter fields: eventName, year, event
      // status field doesn't exist in the schema
    },
    pagination: {
      pageIndex: 0,
      pageSize: 1000, // Large page size to get all events
    },
  });

  return {
    events: (data?.data as any[]) || [],
    isLoading,
    error: error as Error | null,
    refetch,
  };
}

export function useEventHolidayType(type?: string) {
  const { data: events, isLoading, error } = api.eventHoliday.get_all.useQuery({ type });

  return {
    events: events?.data || [],
    isLoading,
    error,
  };
}
