import { api } from "@admin/trpc/react";

export const useWharfById = (documentId: string) => {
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