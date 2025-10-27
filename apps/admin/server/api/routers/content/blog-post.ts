import { uploadMedia } from "@admin/server/lib/media";
import { ky } from "@admin/services/ky";
import { BaseResponse } from "@workspace/schemas/api-response";
import { Content, ContentVersion, Media, blogPostSchemaBase } from "@workspace/schemas/content";
import { BlogPost } from "@workspace/schemas/content/blog-post";
import qs from "qs";

import {
  BlogPostRequest,
  createBlogSchema,
  updateBlogSchema,
} from "../../schemas/content/blog-post";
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

export const blogPostRouter = createTRPCRouter({
  getById: protectedProcedure
    .input(blogPostSchemaBase.pick({ documentId: true }))
    .query(async ({ input }) => {
      const query = qs.stringify(
        {
          populate: ["content.seo", "thumbnail", "content.contentVersions"],
        },
        {
          addQueryPrefix: true,
        }
      );
      const blogPost = (
        await ky.get<BaseResponse<BlogPost>>(`blog-posts/${input.documentId}`, {
          searchParams: query,
        })
      ).data;
      return blogPost;
    }),

  create: protectedProcedure.input(createBlogSchema).mutation(async ({ input, ctx }) => {
    const { data, file } = input;
    const uploadedImage = await uploadContentImage(file);
    const contentResult = await createContent({
      body: data.content.body,
      userId: ctx.user!.id,
      seo: data.content.seo,
      type: "blog",
    });
    const blogPostRequest: BlogPostRequest = {
      title: data.title,
      shortDescription: data.shortDescription,
      content: {
        connect: [
          {
            documentId: contentResult.documentId,
            id: contentResult.id,
          },
        ],
      },
      thumbnail: {
        id: uploadedImage[0].id,
      },
    };
    const createQuery = qs.stringify({
      populate: ["content"],
    });
    return (
      await ky.post<BaseResponse<BlogPost>>(`blog-posts?${createQuery}`, {
        data: blogPostRequest,
      })
    ).data;
  }),
  update: protectedProcedure.input(updateBlogSchema).mutation(async ({ input, ctx }) => {
    const { data, file } = input;

    // UPDATE BLOG POST
    const query = qs.stringify({
      populate: ["content", "thumbnail"],
    });
    const blogPost = await (
      await ky.get<BaseResponse<BlogPost>>(`blog-posts/${data.documentId}`, { searchParams: query })
    ).data;

    const blogPostRequest: Partial<BlogPostRequest> = {
      title: data.title,
      shortDescription: data.shortDescription,
    };

    if (file && blogPost.thumbnail) {
      // check is change image
      const isChangeImage = file && file.name !== (blogPost.thumbnail as Media)?.name;
      if (isChangeImage) {
        const uploadedImage = await uploadContentImage(file);
        blogPostRequest.thumbnail = {
          id: uploadedImage[0]?.id,
        };
      } else {
        blogPostRequest.thumbnail = {
          id: blogPost.thumbnail?.id,
        };
      }
    }

    const updateQuery = qs.stringify({
      populate: ["content"],
    });
    const blogResult = (
      await ky.put<BaseResponse<BlogPost>>(`blog-posts/${data.documentId}?${updateQuery}`, {
        data: blogPostRequest,
      })
    ).data;

    // UPDATE CONTENT
    await updateContent({
      documentId: blogPost.content.documentId,
      body: data.content.body,
      seo: data.content.seo,
      type: "blog",
      userId: ctx.user!.id,
    });

    return blogResult;
  }),
});
