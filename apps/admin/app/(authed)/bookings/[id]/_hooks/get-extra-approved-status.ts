import { api } from "@admin/trpc/react";

interface UseGetExtraApprovedStatusOptions {
  bookingId: string;
  extraId?: string;
  providerId?: string;
  enabled?: boolean;
}

interface UseGetExtraApprovedStatusReturn {
  extraApprovedStatus: any | undefined;
  isLoading: boolean;
  error: Error | null;
  refetch: () => void;
}

export function useGetExtraApprovedStatus({
  bookingId,
  extraId,
  providerId,
  enabled = true,
}: UseGetExtraApprovedStatusOptions): UseGetExtraApprovedStatusReturn {
  const {
    data: extraApprovedStatus,
    isLoading,
    error,
    refetch,
  } = api.booking.getExtraApprovedStatuses.useQuery(
    { bookingId, extraId, providerId },
    {
      enabled: enabled && !!bookingId,
      retry: 1,
      staleTime: 5 * 60 * 1000, // 5 minutes
    }
  );

  return {
    extraApprovedStatus: extraApprovedStatus as any | undefined,
    isLoading,
    error: error as Error | null,
    refetch,
  };
}
