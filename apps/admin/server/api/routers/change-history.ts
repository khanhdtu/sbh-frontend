import { createTRPCRouter, protectedProcedure } from "@admin/server/api/trpc";
import { ky } from "@admin/services/ky";
import { BaseResponse } from "@workspace/schemas/api-response";
import { ChangeHistory } from "@workspace/schemas/change-history";

import { updateChangeHistorySchema } from "../schemas/change-history";

export const changeHistoryRouter = createTRPCRouter({
  update: protectedProcedure.input(updateChangeHistorySchema).mutation(async ({ input }) => {
    const { documentId, ...rest } = input;
    const body = { data: rest };
    const result = await ky.put<BaseResponse<ChangeHistory>>(
      `/change-histories/${input.documentId}`,
      body
    );
    return result.data;
  }),
});
