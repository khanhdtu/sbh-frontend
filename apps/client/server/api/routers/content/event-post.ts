import { ky } from "@client/services/ky";
import { BaseResponse, Content, EventPost } from "@workspace/schemas/api-response";
import { eventPostSchemaBase } from "@workspace/schemas/event-post";
// bạn cần tạo schema này
import qs from "qs";

import { createTRPCRouter } from "../../trpc";
import { publicProcedure } from "../../trpc";

export const eventPostRouter = createTRPCRouter({
  getEvents: publicProcedure.query(async () => {
    const query = qs.stringify(
      {
        filters: {
          type: { $eq: "event" },
          eventPost: { $notNull: true },
          isHidden: { $ne: true },
          state: { $eq: "published" },
        },
        populate: ["eventPost.event", "eventPost.thumbnail", "contentVersions"],
        pagination: { limit: 100 },
      },
      { addQueryPrefix: true }
    );

    const res = await ky.get<BaseResponse<Content[]>>(`contents${query}`);
    return res.data;
  }),

  getById: publicProcedure
    .input(eventPostSchemaBase.pick({ documentId: true }))
    .query(async ({ input }) => {
      const query = qs.stringify(
        {
          populate: ["content.contentVersions", "content.seo", "thumbnail", "event.datetimes"],
        },
        { addQueryPrefix: true }
      );

      const res = await ky.get<BaseResponse<EventPost>>(`event-posts/${input.documentId}`, {
        searchParams: query,
      });

      return res.data;
    }),

  getByEvent: publicProcedure
    .input(eventPostSchemaBase.pick({ documentId: true }))
    .query(async ({ input }) => {
      const query = qs.stringify(
        {
          populate: ["content.contentVersions", "content.seo", "faqs.items", "files"],
          filters: {
            event: {
              documentId: { $eq: input.documentId },
            },
          },
          pagination: { limit: 1 },
        },
        { addQueryPrefix: true }
      );

      const res = await ky.get<BaseResponse<EventPost[]>>(`event-posts`, {
        searchParams: query,
      });

      return res.data?.[0];
    }),
});
