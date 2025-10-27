import { ky } from "@client/services/ky";
import { BaseResponse, Content } from "@workspace/schemas/api-response";
import { otherPostSchemaBase, pageTypeSchema } from "@workspace/schemas/content/other-post";
import qs from "qs";
import { z } from "zod";

import { createTRPCRouter } from "../../trpc";
import { publicProcedure } from "../../trpc";

export const otherPostRouter = createTRPCRouter({
  getByType: publicProcedure.input(z.object({ type: pageTypeSchema })).query(async ({ input }) => {
    const query = qs.stringify(
      {
        filters: {
          type: { $eq: "other" },
          otherPost: {
            type: { $eq: input.type },
          },
          isHidden: { $ne: true },
        },
        populate: ["otherPost", "contentVersions"],
        pagination: { limit: 1 },
      },
      { addQueryPrefix: true }
    );

    const res = await ky.get<BaseResponse<Content[]>>(`contents${query}`);
    return res.data?.[0];
  }),

  getById: publicProcedure
    .input(otherPostSchemaBase.pick({ documentId: true }))
    .query(async ({ input }) => {
      const query = qs.stringify(
        {
          populate: ["content.contentVersions", "content.seo", "faqs.items"],
        },
        { addQueryPrefix: true }
      );

      const res = await ky.get<BaseResponse<Content>>(`other-posts/${input.documentId}`, {
        searchParams: query,
      });

      return res.data;
    }),
});
