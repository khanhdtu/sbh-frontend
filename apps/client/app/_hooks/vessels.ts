import { api } from "@client/trpc/react";

export const useVessels = () => {
  const { data: vessels, isLoading: isLoadingVessels } = api.vessel.list.useQuery({
    pagination: {
      pageIndex: 0,
      pageSize: 100, // Lấy tối đa 100 vessels
    },
    sort: {
      sortBy: "vesselName",
      sortOrder: "asc",
    },
    filters: {
      vesselStatus: "ACTIVATED", // Chỉ lấy vessels đang active
    },
  });

  return {
    vessels: vessels?.data || [],
    isLoadingVessels,
  };
};
