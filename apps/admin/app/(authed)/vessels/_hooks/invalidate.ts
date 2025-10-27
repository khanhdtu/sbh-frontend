import { api } from "@admin/trpc/react";
import { useRouter } from "next/navigation";
import { useCallback } from "react";

export const useInvalidate = (documentId?: string) => {
  const utils = api.useUtils();

  const router = useRouter();

  const invalidate = useCallback(() => {
    utils.vessel.getById.invalidate(
      {
        documentId: documentId,
      },
      {
        refetchType: "all",
      }
    );
    utils.vessel.list.invalidate(undefined, {
      refetchType: "all",
    });
    router.replace("/vessels");
  }, [utils, router, documentId]);

  return {
    invalidate,
  };
};
