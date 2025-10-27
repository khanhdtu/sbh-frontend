import { createTRPCRouter, protectedProcedure } from "@client/server/api/trpc";
import { ky } from "@client/services/ky";
import { BaseResponse } from "@workspace/schemas/api-response";
import {
  RequestAvailabilityForm,
  requestAvailabilitySchema,
} from "@workspace/schemas/request-availability";

export const requestAvailabilityRouter = createTRPCRouter({
  create: protectedProcedure.input(requestAvailabilitySchema).mutation(async ({ input }) => {
    const body = {
      data: {
        ...input,
        startTime1: input.startTime1 ? Number(input.startTime1) : undefined,
        endTime1: input.endTime1 ? Number(input.endTime1) : undefined,
        startTime2: input.startTime2 ? Number(input.startTime2) : undefined,
        endTime2: input.endTime2 ? Number(input.endTime2) : undefined,
        startTime3: input.startTime3 ? Number(input.startTime3) : undefined,
        endTime3: input.endTime3 ? Number(input.endTime3) : undefined,
      },
    };
    const result = await ky.post<BaseResponse<RequestAvailabilityForm>>(
      "request-availabilities",
      body
    );
    return result.data;
  }),
});
