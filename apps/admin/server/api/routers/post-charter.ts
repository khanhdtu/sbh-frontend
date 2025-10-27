import { createTRPCRouter, protectedProcedure } from "@admin/server/api/trpc";
import { ky } from "@admin/services/ky";
import { BaseResponse } from "@workspace/schemas/api-response";
import { PostCharterCheck } from "@workspace/schemas/post-charter";

import {
  createPostCharterCheckSchema,
  updatePostCharterCheckSchema,
} from "../schemas/post-charter";

export const postCharterCheckRouter = createTRPCRouter({
  // 👉 Create
  create: protectedProcedure.input(createPostCharterCheckSchema).mutation(async ({ input }) => {
    const body = {
      data: {
        ...input,
        items: input.items?.map((item) => ({
          ...item,
          attachments: item.attachments?.map((att) => ({ id: att.id })),
        })),
      },
    };

    const result = await ky.post<BaseResponse<PostCharterCheck>>("post-charter-checks", body);
    return result.data;
  }),

  // 👉 Update
  update: protectedProcedure.input(updatePostCharterCheckSchema).mutation(async ({ input }) => {
    const { documentId, ...rest } = input;
    const body = { data: rest };
    const result = await ky.put<BaseResponse<PostCharterCheck>>(
      `post-charter-checks/${documentId}`,
      body
    );
    return result.data;
  }),
});
