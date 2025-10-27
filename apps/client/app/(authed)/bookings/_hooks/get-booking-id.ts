import { api } from "@client/trpc/react";

import { ZAddedBooking } from "../_schemas/z-added-booking";

interface UseGetBookingByIDOptions {
  documentId: string;
  enabled?: boolean;
}

interface UseGetBookingByIDReturn {
  booking: ZAddedBooking | undefined;
  isLoading: boolean;
  error: Error | null;
  refetch: () => void;
}

export function useGetBookingByID({
  documentId,
  enabled = true,
}: UseGetBookingByIDOptions): UseGetBookingByIDReturn {
  if (!documentId) {
    return {
      booking: undefined,
      isLoading: false,
      error: null,
      refetch: () => {},
    };
  }

  const {
    data: booking,
    isLoading,
    error,
    refetch,
  } = api.booking.getById.useQuery(
    { documentId },
    {
      enabled: enabled && !!documentId,
      retry: 1,
      staleTime: 5 * 60 * 1000, // 5 minutes
    }
  );

  return {
    booking: booking as ZAddedBooking | undefined,
    isLoading,
    error: error as Error | null,
    refetch,
  };
}
