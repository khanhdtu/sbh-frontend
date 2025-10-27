import { api } from "@client/trpc/react";

interface UseVesselByIdProps {
  documentId: string;
  enabled?: boolean;
}

export function useVesselById({ documentId = "" }: UseVesselByIdProps) {
  const {
    data: vessel,
    isLoading,
    error,
  } = api.vessel.getById.useQuery({
    documentId,
  });

  return {
    vessel,
    isLoading,
    error,
  };
}
