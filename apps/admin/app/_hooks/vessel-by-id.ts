import { api } from "@admin/trpc/react";

interface UseVesselByIdProps {
  vesselId: string;
  enabled?: boolean;
}

export function useVesselById({ vesselId }: UseVesselByIdProps) {
  if (!vesselId) return {
    vessel: null,
    isLoading: false,
    error: null,
  };

  const { data: vessel, isLoading, error } = api.vessel.getById.useQuery(
    {
      documentId: vesselId,
    }
  );

  return {
    vessel,
    isLoading,
    error,
  };
}
