import { api } from "@client/trpc/react";
import { type Extra } from "@workspace/schemas/extra";

interface UseExtrasReturn {
  extras: Extra[];
  isLoading: boolean;
  error: Error | null;
  refetch: () => void;
}

export function useExtras(): UseExtrasReturn {
  const { data, isLoading, error, refetch } = api.extra.list.useQuery({
    filters: {
      status: "activated",
    },
    pagination: {
      pageIndex: 0,
      pageSize: 1000, // Large page size to get all activated extras
    },
    populate: ["providers", "extraSurchargeRules.event", "extraSurchargeRules.surchargeModel"],
  });

  return {
    extras: data?.data || [],
    isLoading,
    error: error as Error | null,
    refetch,
  };
}
