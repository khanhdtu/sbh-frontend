import { createTRPCRouter, protectedProcedure } from "@client/server/api/trpc";
import { ky } from "@client/services/ky";
import { paginationSchema } from "@workspace/schemas/pagination";
import { z } from "zod";

let post = {
  id: 1,
  name: "Hello World",
};

export const postRouter = createTRPCRouter({
  list: protectedProcedure.input(paginationSchema).query(async ({ input }) => {
    const { pageSize: page_size, pageIndex: page } = input;
    return ky.get({
      url: "/posts",
      params: { page_size, page },
    });
  }),

  create: protectedProcedure
    .input(z.object({ name: z.string().min(1) }))
    .mutation(async ({ input }) => {
      post = { id: post.id + 1, name: input.name };
      return post;
    }),

  getLatest: protectedProcedure.query(() => {
    return post;
  }),

  getSecretMessage: protectedProcedure.query(() => {
    return "you can now see this secret message!";
  }),
});
