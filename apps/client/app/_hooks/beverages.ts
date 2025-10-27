import { api } from "@client/trpc/react";

export function useBeverages() {
  const { data, isLoading, error } = api.menusBeverage.getAll.useQuery();

  return {
    beverages: data?.data || [],
    isLoading,
    error,
  };
}
