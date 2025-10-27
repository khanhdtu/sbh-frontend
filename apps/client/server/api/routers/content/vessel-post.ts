import { ky } from "@client/services/ky";
import { BaseResponse, VesselPost } from "@workspace/schemas/api-response";
import { vesselPostSchemaBase } from "@workspace/schemas/vessel-post";
import qs from "qs";

import { createTRPCRouter } from "../../trpc";
import { protectedProcedure, publicProcedure } from "../../trpc";

export const vesselPostRouter = createTRPCRouter({
  getVessels: protectedProcedure.query(async () => {
    const query = qs.stringify(
      {
        populate: ["post"],
      },
      {
        addQueryPrefix: true,
      }
    );
    return (await ky.get<BaseResponse<VesselPost[]>>(`vessel-posts${query}`)).data;
  }),

  getById: protectedProcedure
    .input(vesselPostSchemaBase.pick({ documentId: true }))
    .query(async ({ input }) => {
      const query = qs.stringify(
        {
          populate: [
            "content.contentVersions",
            "content.seo",
            "faqs.items",
            "vessel",
            "files",
            "amenities",
          ],
        },
        {
          addQueryPrefix: true,
        }
      );
      const vesselPost = (
        await ky.get<BaseResponse<VesselPost>>(`vessel-posts/${input.documentId}`, {
          searchParams: query,
        })
      ).data;
      return vesselPost;
    }),

  getByVessel: publicProcedure
    .input(vesselPostSchemaBase.pick({ documentId: true }))
    .query(async ({ input }) => {
      const query = qs.stringify(
        {
          populate: [
            "content.contentVersions",
            "content.seo",
            "faqs.items",
            "vessel",
            "files",
            "amenities",
            "vessel",
          ],
          filters: {
            vessel: {
              documentId: { $eq: input.documentId }, // or documentId: { $eq: input.documentId }
            },
          },
          pagination: { limit: 1 },
        },
        {
          addQueryPrefix: true,
        }
      );
      const vesselPosts = (
        await ky.get<BaseResponse<VesselPost[]>>(`vessel-posts`, {
          searchParams: query,
        })
      ).data;
      return vesselPosts[0];
    }),
});
