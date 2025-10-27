import { createTRPCRouter, publicProcedure } from "@client/server/api/trpc";
import { ky } from "@client/services/ky";
import { BaseResponse, BlogPost } from "@workspace/schemas/pagination";
import qs from "qs";
import { z } from "zod";

export const blogPostRouter = createTRPCRouter({
  getAll: publicProcedure.query(async () => {
    const queryObj = {
      populate: ["thumbnail", "content"],
      sort: ["publishedAt:desc"], // Sort by publish date, newest first
    };

    const query = qs.stringify(queryObj, { addQueryPrefix: true });
    const result = await ky.get<BaseResponse<BlogPost[]>>(`/blog-posts${query}`);

    return {
      data: result.data.filter(
        (blog) => blog.content.state === "published" && blog.content.isHidden === false
      ),
      meta: result.meta,
    };
  }),

  getById: publicProcedure.input(z.object({ id: z.string() })).query(async ({ input }) => {
    const queryObj = {
      populate: ["thumbnail", "content", "content.contentVersions"],
    };

    const query = qs.stringify(queryObj, { addQueryPrefix: true });
    const result = await ky.get<BaseResponse<BlogPost>>(`/blog-posts/${input.id}${query}`);
    return result.data;
  }),

  getPaginated: publicProcedure
    .input(
      z.object({
        page: z.number().min(1).default(1),
        pageSize: z.number().min(1).max(100).default(20),
      })
    )
    .query(async ({ input }) => {
      const queryObj = {
        populate: ["thumbnail", "content"], // Add content to see each blog state (draft, hidden, published, etc)
        pagination: {
          page: input.page,
          pageSize: input.pageSize,
        },
        sort: ["publishedAt:desc"],
        filters: {
          content: {
            state: { $eq: "published" },
            isHidden: { $eq: false },
          },
        },
      };
      const query = qs.stringify(queryObj, { addQueryPrefix: true });

      const result = await ky.get<BaseResponse<BlogPost[]>>(`/blog-posts${query}`);

      return {
        data: result.data,
        meta: result.meta,
      };
    }),
});
