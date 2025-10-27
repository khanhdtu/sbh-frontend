import { uploadMedia } from "@admin/server/lib/media";
import { ky } from "@admin/services/ky";
import { BaseResponse } from "@workspace/schemas/api-response";
import { Media, ServicePost, servicePostSchemaBase } from "@workspace/schemas/content/service-post";
import qs from "qs";

import {
  ExtraResponse,
  ServicePostRequest,
  createServicePostSchema,
  updateServicePostSchema,
} from "../../schemas/content/service-post";
import { uploadMediaSchema } from "../../schemas/media";
import { createTRPCRouter } from "../../trpc";
import { protectedProcedure } from "../../trpc";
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

export const servicePostRouter = createTRPCRouter({
  getExtras: protectedProcedure.query(async () => {
    const query = qs.stringify(
      {
        populate: ["post"],
      },
      {
        addQueryPrefix: true,
      }
    );
    return (await ky.get<BaseResponse<ExtraResponse[]>>(`extras${query}`)).data;
  }),

  getById: protectedProcedure
    .input(servicePostSchemaBase.pick({ documentId: true }))
    .query(async ({ input }) => {
      const query = qs.stringify(
        {
          populate: ["extra", "content.contentVersions", "content.seo", "thumbnail"],
        },
        {
          addQueryPrefix: true,
        }
      );
      const servicePost = (
        await ky.get<BaseResponse<ServicePost>>(`service-posts/${input.documentId}`, {
          searchParams: query,
        })
      ).data;
      return servicePost;
    }),

  create: protectedProcedure.input(createServicePostSchema).mutation(async ({ input, ctx }) => {
    const { data, file } = input;
    const uploadedImage = await uploadContentImage(file);
    const contentResult = await createContent({
      body: data.content.body,
      userId: ctx.user!.id,
      seo: data.content.seo,
      type: "service",
    });
    const servicePostRequest: ServicePostRequest = {
      extra: {
        connect: [data.extra.id],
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
      await ky.post<BaseResponse<ServicePost>>(`service-posts?${createQuery}`, {
        data: servicePostRequest,
      })
    ).data;
  }),
  update: protectedProcedure.input(updateServicePostSchema).mutation(async ({ input, ctx }) => {
    const { data, file } = input;

    // UPDATE SERVICE POST
    const query = qs.stringify({
      populate: ["content", "thumbnail"],
    });
    const servicePost = await (
      await ky.get<BaseResponse<ServicePost>>(`service-posts/${data.documentId}`, {
        searchParams: query,
      })
    ).data;

    const servicePostRequest: Partial<ServicePostRequest> = {
      extra: {
        connect: [data.extra.id],
      },
    };

    if (file && servicePost.thumbnail) {
      // check is change image
      const isChangeImage = file && file.name !== (servicePost.thumbnail as Media)?.name;
      if (isChangeImage) {
        const uploadedImage = await uploadContentImage(file);
        servicePostRequest.thumbnail = {
          id: uploadedImage[0]?.id,
        };
      } else {
        servicePostRequest.thumbnail = {
          id: servicePost.thumbnail?.id,
        };
      }
    }

    const updateQuery = qs.stringify({
      populate: ["content"],
    });
    const servicePostResult = (
      await ky.put<BaseResponse<ServicePost>>(`service-posts/${data.documentId}?${updateQuery}`, {
        data: servicePostRequest,
      })
    ).data;

    // UPDATE CONTENT
    await updateContent({
      documentId: servicePost.content.documentId,
      body: data.content.body,
      seo: data.content.seo,
      type: "service",
      userId: ctx.user!.id,
    });

    return servicePostResult;
  }),
});
