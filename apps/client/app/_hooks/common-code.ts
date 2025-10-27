import { CommonCodeType } from "@workspace/schemas/common-code";
import { api } from "@client/trpc/react";

export const useCommonCode = (type: CommonCodeType) => {
  const { data: commonCodes, isLoading: isLoadingCommonCodes } = api.commonCode.getByType.useQuery({
    type,
  });

  return {
    commonCodes,
    isLoadingCommonCodes,
  };
};

export const useCharterTypes = () => {
  return useCommonCode(CommonCodeType.CHARTER_TYPE);
}; 