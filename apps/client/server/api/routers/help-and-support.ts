import { ky } from "@client/services/ky";
import { TRPCError } from "@trpc/server";
import { BaseResponse } from "@workspace/schemas/api-response";
import { OtherPost } from "@workspace/schemas/content/other-post";
import qs from "qs";

import { createTRPCRouter, publicProcedure } from "../trpc";

export const helpAndSupportRouter = createTRPCRouter({
  gets: publicProcedure.query(async () => {
    const query = qs.stringify(
      {
        filters: {
          type: { $eq: "help&support" },
        },
        populate: ["content.contentVersions", "content.seo", "faqs.items"],
      },
      {
        addQueryPrefix: true,
      }
    );
    const res = await ky.get<BaseResponse<OtherPost[]>>(`other-posts`, {
      searchParams: query,
    });
    const data = res.data;
    if (!data || data.length === 0) {
      return null;
    }
    return data[0];
  }),
});
