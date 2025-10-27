import { api } from "@admin/trpc/react";
import { PageType } from "@workspace/schemas/content";
import { useMemo } from "react";

import { useContentType } from "../../../_hooks/content-type";

export const useOtherTypeEnabled = () => {
  const [contentType] = useContentType();

  const { data: typeUsed, isLoading: isCheckingEnabled } = api.otherPost.getTypeUsed.useQuery(
    undefined,
    {
      enabled: contentType === "other",
    }
  );

  const isEnabled = useMemo(() => {
    if (contentType === "other") {
      if (isCheckingEnabled) return false;
      if (!typeUsed) return true;
      const usedTypes = typeUsed.map((item) => item.type);
      const allTypesUsed = Object.values(PageType).every((type) => usedTypes.includes(type));
      if (allTypesUsed) return false;
      return true;
    }
    return true;
  }, [contentType, typeUsed, isCheckingEnabled]);

  return isEnabled;
};
