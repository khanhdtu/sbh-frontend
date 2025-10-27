import { ky } from "@admin/services/ky";
import { BaseResponse, PageType } from "@workspace/schemas/api-response";
import { OtherPost, otherPostSchemaBase } from "@workspace/schemas/content/other-post";
import qs from "qs";

import {
  OtherPostRequest,
  createOtherPostSchema,
  updateOtherPostSchema,
} from "../../schemas/content/other-post";
import { createTRPCRouter } from "../../trpc";
import { protectedProcedure } from "../../trpc";
import { createContent, updateContent } from "./utils/content";

export const otherPostRouter = createTRPCRouter({
  getTypeUsed: protectedProcedure.query(async () => {
    const query = qs.stringify(
      {
        fields: ["type"],
      },
      {
        addQueryPrefix: true,
      }
    );
    const response = await ky.get<BaseResponse<{ type: PageType }[]>>(`other-posts${query}`);
    return response.data;
  }),

  getById: protectedProcedure
    .input(otherPostSchemaBase.pick({ documentId: true }))
    .query(async ({ input }) => {
      const query = qs.stringify(
        {
          populate: ["content.contentVersions", "content.seo", "faqs.items"],
        },
        {
          addQueryPrefix: true,
        }
      );
      const servicePost = (
        await ky.get<BaseResponse<OtherPost>>(`other-posts/${input.documentId}`, {
          searchParams: query,
        })
      ).data;
      return servicePost;
    }),

  create: protectedProcedure.input(createOtherPostSchema).mutation(async ({ input, ctx }) => {
    const { faqs, content, type } = input;
    const contentResult = await createContent({
      body: content.body,
      userId: ctx.user!.id,
      seo: content.seo,
      type: "other",
    });
    const otherPostRequest: OtherPostRequest = {
      type,
      faqs: faqs,
      content: {
        connect: [contentResult.id],
      },
    };
    const createQuery = qs.stringify({
      populate: ["content"],
    });
    return (
      await ky.post<BaseResponse<OtherPost>>(`other-posts?${createQuery}`, {
        data: otherPostRequest,
      })
    ).data;
  }),
  update: protectedProcedure.input(updateOtherPostSchema).mutation(async ({ input, ctx }) => {
    const { documentId, faqs, content, type } = input;

    // UPDATE SERVICE POST
    const query = qs.stringify({
      populate: ["content"],
    });
    const servicePost = await (
      await ky.get<BaseResponse<OtherPost>>(`other-posts/${documentId}`, {
        searchParams: query,
      })
    ).data;

    const servicePostRequest: Partial<OtherPostRequest> = {
      type,
      faqs,
    };

    const updateQuery = qs.stringify({
      populate: ["content"],
    });
    const servicePostResult = (
      await ky.put<BaseResponse<OtherPost>>(`other-posts/${documentId}?${updateQuery}`, {
        data: servicePostRequest,
      })
    ).data;

    // UPDATE CONTENT
    await updateContent({
      documentId: servicePost.content.documentId,
      body: content.body,
      seo: content.seo,
      type: "other",
      userId: ctx.user!.id,
    });

    return servicePostResult;
  }),
});
