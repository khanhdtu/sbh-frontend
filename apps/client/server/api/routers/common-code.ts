import { createTRPCRouter, protectedProcedure, publicProcedure } from "@client/server/api/trpc";
import { ky } from "@client/services/ky";
import { BaseResponse } from "@workspace/schemas/api-response";
import { CommonCode } from "@workspace/schemas/common-code";
import qs from "qs";

import { getByTypeSchema } from "../schemas/common-code";

export const commonCodeRouter = createTRPCRouter({
  getByType: publicProcedure.input(getByTypeSchema).query(async ({ input }) => {
    const query = qs.stringify({
      filters: {
        type: input.type,
      },
    });
    const response = await ky.get<BaseResponse<CommonCode[]>>("/common-codes", {
      searchParams: query,
    });

    return response.data;
  }),
});
