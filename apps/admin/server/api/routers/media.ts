import { ky } from "@admin/services/ky";
import { z } from "zod";

import { MediaResponse } from "../schemas/media";
import { createTRPCRouter } from "../trpc";
import { protectedProcedure } from "../trpc";

export const mediaRouter = createTRPCRouter({
  // DEPRECATED
  upload: protectedProcedure.input(z.instanceof(FormData)).mutation(async ({ input }) => {
    return ky.postFormData<MediaResponse>("upload", input);
  }),

  downloadAsBase64: protectedProcedure.input(z.string()).query(async ({ input }) => {
    const response = await fetch(input);
    const arrayBuffer = await response.arrayBuffer();
    // Convert ArrayBuffer to base64 string
    const buffer = Buffer.from(arrayBuffer);
    return `data:${response.headers.get("content-type") || "application/octet-stream"};base64,${buffer.toString("base64")}`;
  }),
});
