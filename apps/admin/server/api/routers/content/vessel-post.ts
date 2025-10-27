import { uploadMedia, uploadMediaMultiple } from "@admin/server/lib/media";
import { ky } from "@admin/services/ky";
import { BaseResponse, Media, PageType, VesselPost } from "@workspace/schemas/api-response";
import { vesselPostSchemaBase } from "@workspace/schemas/content/vessel-post";
import qs from "qs";

import {
  VesselPostRequest,
  createVesselPostSchema,
  updateVesselPostSchema,
} from "../../schemas/content/vessel-post";
import {
  UploadMedia,
  UploadMediaMultiple,
  uploadMediaMultipleSchema,
  uploadMediaSchema,
} from "../../schemas/media";
import { createTRPCRouter } from "../../trpc";
import { protectedProcedure } from "../../trpc";
import { createContent, updateContent } from "./utils/content";

const uploadContentImage = (files: File[]) => {
  const mediaRequest: UploadMediaMultiple[] = [];
  files.forEach((file) => {
    mediaRequest.push({
      files: [file],
    } as UploadMediaMultiple);
  });
  return uploadMediaMultiple(mediaRequest);
};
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

  getByVessel: protectedProcedure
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

  create: protectedProcedure.input(createVesselPostSchema).mutation(async ({ input, ctx }) => {
    const { data, files } = input;
    const uploadedImages = files ? await uploadContentImage(files) : [];
    const contentResult = await createContent({
      body: data.content.body,
      userId: ctx.user!.id,
      seo: data.content.seo,
      type: "vessel",
    });
    const vesselPostRequest: VesselPostRequest = {
      boatStyle: data.boatStyle,
      length: data.length,
      capacity: data.capacity,
      minimumHours: data.minimumHours,
      faqs: data.faqs,
      content: {
        connect: [contentResult.id],
      },
      vessel: data.vessel,
      amenities:
        data.amenities?.map((amenity) => ({
          id: amenity.id,
          amenity_name: amenity.amenity_name,
          amenity_icon: amenity.amenity_icon,
        })) ?? [],
      files: uploadedImages?.map((img: any) => ({ id: img.id })) ?? [],
      featuredOnHomepage: data.featuredOnHomepage,
    };
    const createQuery = qs.stringify({
      populate: ["content"],
    });
    return (
      await ky.post<BaseResponse<VesselPost>>(`vessel-posts?${createQuery}`, {
        data: vesselPostRequest,
      })
    ).data;
  }),
  update: protectedProcedure.input(updateVesselPostSchema).mutation(async ({ input, ctx }) => {
    const { data, files } = input;

    // UPDATE Vessel POST
    const query = qs.stringify({
      populate: ["vessel", "content"],
    });
    const vesselPost = await (
      await ky.get<BaseResponse<VesselPost>>(`vessel-posts/${data.documentId}`, {
        searchParams: query,
      })
    ).data;

    const vesselPostRequest: Partial<VesselPostRequest> = {
      boatStyle: data.boatStyle,
      length: data.length,
      capacity: data.capacity,
      minimumHours: data.minimumHours,
      faqs: data.faqs,
      vessel: data.vessel,
      amenities:
        data.amenities?.map((amenity) => ({
          id: amenity.id,
          amenity_name: amenity.amenity_name,
          amenity_icon: amenity.amenity_icon,
        })) ?? [],
      featuredOnHomepage: data.featuredOnHomepage,
    };

    if (Array.isArray(files) && files.length > 0) {
      // Check which files are new (not in vesselPost.media)
      const existingNames = (vesselPost.files ?? []).map((m: Media) => m.name);
      const newFiles = files.filter((file: File) => !existingNames.includes(file.name));

      let uploadedImages: Awaited<ReturnType<typeof uploadContentImage>> = [];
      if (newFiles.length > 0) {
        uploadedImages = await uploadContentImage(newFiles);
      }

      // Combine existing and newly uploaded media IDs
      vesselPostRequest.files = [
        // Keep existing media that are still present
        ...(vesselPost.files ?? [])
          .filter((m: Media) => files.some((file: File) => file.name === m.name))
          .map((m: Media) => m),
        // Add newly uploaded media
        ...(uploadedImages?.map((img: any) => ({ id: img.id })) ?? []),
      ];
    } else {
      vesselPostRequest.files = [];
    }

    const updateQuery = qs.stringify({
      populate: ["vessel", "faqs", "content", "amenities"],
    });
    const vesselResult = (
      await ky.put<BaseResponse<VesselPost>>(`vessel-posts/${data.documentId}?${updateQuery}`, {
        data: vesselPostRequest,
      })
    ).data;

    // UPDATE CONTENT
    await updateContent({
      documentId: vesselPost.content.documentId,
      body: data.content.body,
      seo: data.content.seo,
      type: "vessel",
      userId: ctx.user!.id,
    });

    return vesselResult;
  }),
});
