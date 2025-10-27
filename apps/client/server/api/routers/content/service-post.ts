import { ky } from "@client/services/ky";
import { BaseResponse, Content, ServicePost } from "@workspace/schemas/api-response";
import { servicePostSchemaBase } from "@workspace/schemas/service-post";
// bạn cần tạo schema này
import qs from "qs";

import { createTRPCRouter } from "../../trpc";
import { publicProcedure } from "../../trpc";

export const servicePostRouter = createTRPCRouter({
  getServices: publicProcedure.query(async () => {
    const query = qs.stringify(
      {
        filters: {
          type: { $eq: "service" },
          servicePost: { $notNull: true },
          isHidden: { $ne: true },
        },
        populate: ["servicePost.extra", "servicePost.thumbnail", "contentVersions"],
        pagination: { limit: 100 },
      },
      { addQueryPrefix: true }
    );

    const res = await ky.get<BaseResponse<Content[]>>(`contents${query}`);
    return res.data;
  }),

  getById: publicProcedure
    .input(servicePostSchemaBase.pick({ documentId: true }))
    .query(async ({ input }) => {
      const query = qs.stringify(
        {
          populate: ["content.contentVersions", "content.seo", "thumbnail", "extra"],
        },
        { addQueryPrefix: true }
      );

      const res = await ky.get<BaseResponse<ServicePost>>(`service-posts/${input.documentId}`, {
        searchParams: query,
      });

      return res.data;
    }),

  getByService: publicProcedure
    .input(servicePostSchemaBase.pick({ documentId: true }))
    .query(async ({ input }) => {
      const query = qs.stringify(
        {
          populate: ["content.contentVersions", "content.seo", "faqs.items", "files", "amenities"],
          filters: {
            service: {
              documentId: { $eq: input.documentId },
            },
          },
          pagination: { limit: 1 },
        },
        { addQueryPrefix: true }
      );

      const res = await ky.get<BaseResponse<ServicePost[]>>(`service-posts`, {
        searchParams: query,
      });

      return res.data?.[0];
    }),
});
