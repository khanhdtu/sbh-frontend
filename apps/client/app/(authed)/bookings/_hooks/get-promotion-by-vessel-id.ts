import { api } from "@client/trpc/react";

interface UsePromotionByVesselIdProps {
  vesselId: string | number;
  enabled?: boolean;
}

/**
 * Hook to get promotions by vessel ID
 * @param vesselId - The vessel ID to filter promotions
 * @param enabled - Whether the query should be enabled
 * @returns Query result with promotions data
 */
export function usePromotionByVesselId({ vesselId, enabled = true }: UsePromotionByVesselIdProps) {
  return api.promotion.list.useQuery(
    {
      pagination: { pageIndex: 0, pageSize: 100 }, // Get more results for vessel-specific queries
      filters: {
        vessel_id: String(vesselId), // Convert to string as expected by API
      } as any,
    },
    {
      enabled: enabled && !!vesselId, // Only run if enabled and vesselId exists
      staleTime: 5 * 60 * 1000, // Cache for 5 minutes
      refetchOnWindowFocus: false, // Don't refetch on window focus
    }
  );
}

/**
 * Hook to get promotions by vessel ID with custom pagination
 * @param vesselId - The vessel ID to filter promotions
 * @param pageIndex - Page index for pagination
 * @param pageSize - Page size for pagination
 * @param enabled - Whether the query should be enabled
 * @returns Query result with promotions data
 */
export function usePromotionByVesselIdPaginated({
  vesselId,
  pageIndex = 0,
  pageSize = 10,
  enabled = true,
}: UsePromotionByVesselIdProps & {
  pageIndex?: number;
  pageSize?: number;
}) {
  return api.promotion.list.useQuery(
    {
      pagination: { pageIndex, pageSize },
      filters: {
        vessel_id: String(vesselId),
      } as any,
    },
    {
      enabled: enabled && !!vesselId,
      staleTime: 5 * 60 * 1000,
      refetchOnWindowFocus: false,
    }
  );
}

/**
 * Hook to get active promotions by vessel ID and charter date
 * @param vesselId - The vessel ID to filter promotions
 * @param charterDate - The charter date to filter promotions by date range
 * @param enabled - Whether the query should be enabled
 * @returns Query result with active promotions data filtered by date range
 */
export function useActivePromotionByVesselId({
  vesselId,
  charterDate,
  enabled = true,
}: UsePromotionByVesselIdProps & { charterDate?: Date }) {
  console.log("vesselId", vesselId);

  const query = api.promotion.list.useQuery(
    {
      pagination: { pageIndex: 0, pageSize: 100 },
      filters: {
        promotion_status: "activated",
      } as any,
    },
    {
      enabled: enabled && !!vesselId,
      staleTime: 5 * 60 * 1000,
      refetchOnWindowFocus: false,
    }
  );

  if (!charterDate) {
    return {
      ...query,
      data: [],
    };
  }

  const filteredPromotions =
    query.data?.data?.filter((promotion: any) => {
      const vesselMatch = promotion.vessel?.some((v: any) => v?.vessel?.id === Number(vesselId));

      if (!vesselMatch) return false;

      const startDate = new Date(promotion.start_date);
      const endDate = new Date(promotion.end_date);

      startDate.setHours(0, 0, 0, 0);
      endDate.setHours(23, 59, 59, 999);

      return charterDate >= startDate && charterDate <= endDate;
    }) || [];

  return {
    ...query,
    data: filteredPromotions,
  };
}
