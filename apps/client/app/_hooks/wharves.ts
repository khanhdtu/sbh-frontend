import { api } from "@client/trpc/react";

export const useWharves = () => {
  const { data: wharves, isLoading: isLoadingWharves } = api.wharves.getAll.useQuery();

  return {
    wharves: wharves?.data || [],
    isLoadingWharves,
  };
};

export const useWharfById = (documentId: string) => {
  if (!documentId)
    return {
      wharf: null,
      isLoading: false,
      error: null,
    };

  const { data: wharf, isLoading: isLoadingWharf } = api.wharves.getById.useQuery(
    { documentId },
    {
      enabled: !!documentId,
      staleTime: 5 * 60 * 1000, // 5 minutes
    }
  );

  return {
    wharf: wharf?.data || null,
    isLoadingWharf,
  };
};
