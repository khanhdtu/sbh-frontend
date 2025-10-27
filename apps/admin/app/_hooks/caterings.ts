import { api } from "@admin/trpc/react";

interface UseCateringByIdProps {
  cateringId: string;
  enabled?: boolean;
}

export function useCateringById({ cateringId, enabled = true }: UseCateringByIdProps) {
  if (!cateringId) return {
    catering: null,
    isLoading: false,
    error: null,
  };

  const { data: catering, isLoading, error } = api.cateringMenu.getById.useQuery(
    {
      documentId: cateringId,
    },
    {
      enabled: enabled && !!cateringId,
    }
  );

  return {
    catering,
    isLoading,
    error,
  };
}

export function useCaterings() {
  const { data, isLoading, error } = api.cateringMenu.getAllPop.useQuery();

  return {
    caterings: data?.data || [],
    isLoading,
    error,
  };
}
