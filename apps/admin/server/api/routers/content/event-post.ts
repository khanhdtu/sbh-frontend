import { uploadMedia } from "@admin/server/lib/media";
import { ky } from "@admin/services/ky";
import { BaseResponse, Media, eventPostSchemaBase } from "@workspace/schemas/api-response";
import { EventPost } from "@workspace/schemas/content/event-post";
import qs from "qs";

import {
  EventPostRequest,
  EventResponse,
  createEventPostSchema,
  updateEventPostSchema,
} from "../../schemas/content/event-post";
import { uploadMediaSchema } from "../../schemas/media";
import { createTRPCRouter, protectedProcedure } from "../../trpc";
import { createContent, updateContent } from "./utils/content";

const uploadContentImage = (file: File) => {
  const mediaRequest = {
    files: [file],
    fileInfo: {
      name: file.name,
      folder: "blogs",
    },
  };
  return uploadMedia(uploadMediaSchema.parse(mediaRequest));
};

export const eventPostRouter = createTRPCRouter({
  getEvents: protectedProcedure.query(async () => {
    const query = qs.stringify(
      {
        populate: ["post"],
      },
      {
        addQueryPrefix: true,
      }
    );
    return (await ky.get<BaseResponse<EventResponse[]>>(`/event-holidays${query}`)).data;
  }),

  getById: protectedProcedure
    .input(eventPostSchemaBase.pick({ documentId: true }))
    .query(async ({ input }) => {
      const query = qs.stringify(
        {
          populate: ["event", "content.contentVersions", "content.seo", "thumbnail"],
        },
        {
          addQueryPrefix: true,
        }
      );
      const eventPost = (
        await ky.get<BaseResponse<EventPost>>(`event-posts/${input.documentId}`, {
          searchParams: query,
        })
      ).data;
      return eventPost;
    }),

  create: protectedProcedure.input(createEventPostSchema).mutation(async ({ input, ctx }) => {
    const { data, file } = input;
    const uploadedImage = await uploadContentImage(file);
    const contentResult = await createContent({
      body: data.content.body,
      userId: ctx.user!.id,
      seo: data.content.seo,
      type: "event",
    });
    const eventPostRequest: EventPostRequest = {
      event: {
        connect: [data.event.id],
      },
      content: {
        connect: [contentResult.id],
      },
      thumbnail: {
        id: uploadedImage[0].id,
      },
    };
    const createQuery = qs.stringify({
      populate: ["content"],
    });
    return (
      await ky.post<BaseResponse<EventPost>>(`event-posts?${createQuery}`, {
        data: eventPostRequest,
      })
    ).data;
  }),
  update: protectedProcedure.input(updateEventPostSchema).mutation(async ({ input, ctx }) => {
    const { data, file } = input;

    // UPDATE EVENT POST
    const query = qs.stringify({
      populate: ["content", "thumbnail"],
    });
    const eventPost = await (
      await ky.get<BaseResponse<EventPost>>(`event-posts/${data.documentId}`, {
        searchParams: query,
      })
    ).data;

    const eventPostRequest: Partial<EventPostRequest> = {
      event: {
        connect: [data.event.id],
      },
    };

    if (file && eventPost.thumbnail) {
      // check is change image
      const isChangeImage = file && file.name !== (eventPost.thumbnail as Media)?.name;
      if (isChangeImage) {
        const uploadedImage = await uploadContentImage(file);
        eventPostRequest.thumbnail = {
          id: uploadedImage[0]?.id,
        };
      } else {
        eventPostRequest.thumbnail = {
          id: eventPost.thumbnail?.id,
        };
      }
    }

    const updateQuery = qs.stringify({
      populate: ["content"],
    });
    const eventPostResult = (
      await ky.put<BaseResponse<EventPost>>(`event-posts/${data.documentId}?${updateQuery}`, {
        data: eventPostRequest,
      })
    ).data;

    // UPDATE CONTENT
    await updateContent({
      documentId: eventPost.content.documentId,
      body: data.content.body,
      seo: data.content.seo,
      type: "event",
      userId: ctx.user!.id,
    });

    return eventPostResult;
  }),
});
