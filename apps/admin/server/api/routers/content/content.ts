import { createTRPCRouter, protectedProcedure, publicProcedure } from "@admin/server/api/trpc";
import { ky } from "@admin/services/ky";
import {
  BaseResponse,
  ContentState,
  ContentType,
  ContentVersion,
} from "@workspace/schemas/api-response";
import { Content } from "@workspace/schemas/content";
import qs from "qs";

import {
  ContentRequest,
  ContentVersionRequest,
  deleteBlogSchema,
  publishContentSchema,
  queryContentSchema,
  updateBlogStateSchema,
  updateVisibleBlogSchema,
} from "../../schemas/content/content";
import { AllowedSortField } from "../../schemas/content/content";

const buildPagination = (pageIndex?: number, pageSize?: number) => ({
  page: (pageIndex ?? 0) + 1,
  pageSize,
});

const buildSort = (sortBy?: keyof AllowedSortField, sortOrder?: string) => {
  if (!sortBy) return undefined;
  if (sortBy === "last_edited_by")
    return {
      lastEditedBy: {
        name: sortOrder,
      },
    };
  if (sortBy === "blog_title")
    return {
      blogPost: {
        title: sortOrder,
      },
    };
  if (sortBy === "service_name")
    return {
      servicePost: {
        extra: { extra_name: sortOrder },
      },
    };
  if (sortBy === "event_name")
    return {
      eventPost: {
        event: { name: sortOrder },
      },
    };
  if (sortBy === "other_type")
    return {
      otherPost: {
        type: sortOrder,
      },
    };
  if (sortBy === "vessel_name")
    return {
      vesselPost: {
        vessel: { vesselName: sortOrder },
      },
    };
  return {
    [sortBy]: sortOrder,
  };
};

const buildQueryFilter = (type: ContentType, query?: string) => {
  const filterByType = { type: { $eq: type } };
  const filterByQueryMapping: Record<ContentType, Record<string, unknown>> = {
    blog: {
      $or: [
        { blogPost: { title: { $containsi: query } } },
        { lastEditedBy: { name: { $containsi: query } } },
      ],
    },
    service: {
      $or: [
        { servicePost: { extra: { extra_name: { $containsi: query } } } },
        { lastEditedBy: { name: { $containsi: query } } },
      ],
    },
    other: {
      $or: [{ lastEditedBy: { name: { $containsi: query } } }],
    },
    event: {
      $or: [
        {
          eventPost: {
            event: {
              $or: [{ name: { $containsi: query } }, { type: { $containsi: query } }],
            },
          },
        },
        { lastEditedBy: { name: { $containsi: query } } },
      ],
    },
    vessel: {
      $or: [
        { vesselPost: { vessel: { vesselName: { $containsi: query } } } },
        { lastEditedBy: { name: { $containsi: query } } },
      ],
    },
  };
  if (!query) return filterByType;
  return {
    $and: [filterByType, filterByQueryMapping[type]],
  };
};

const buildStateFilter = (contentState?: ContentState | "hidden") => {
  if (!contentState) return undefined;
  if (contentState === "hidden") return { isHidden: true };
  return { $and: [{ state: contentState }, { isHidden: false }] };
};

const buildFilters = (filters?: {
  type: ContentType;
  title?: string;
  state?: ContentState | "hidden";
}) => {
  if (!filters) return undefined;

  const filterConditions = [
    buildQueryFilter(filters.type, filters.title),
    buildStateFilter(filters.state),
  ].filter(Boolean);

  return filterConditions.length > 0 ? { $and: filterConditions } : undefined;
};

export const contentRouter = createTRPCRouter({
  list: protectedProcedure.input(queryContentSchema).query(async ({ input }) => {
    const populate = ["lastEditedBy"];
    const queryObj: Record<string, unknown> = {
      pagination: buildPagination(input.pagination?.pageIndex, input.pagination?.pageSize),
      sort: buildSort(input.sort?.sortBy, input.sort?.sortOrder),
      filters: buildFilters(input.filters),
    };

    const populateMapping: Record<ContentType, string[]> = {
      blog: ["blogPost"],
      service: ["servicePost.extra"],
      other: ["otherPost"],
      event: ["eventPost.event"],
      vessel: ["vesselPost.vessel"],
    };
    populate.push(...populateMapping[input.filters.type]);

    //check type service
    if (input.filters.type === "service") {
      queryObj.filters = {
        ...(queryObj.filters as Record<string, unknown>),
        servicePost: { $notNull: true },
      };
    }

    const query = qs.stringify(
      {
        ...queryObj,
        populate,
      },
      { addQueryPrefix: true }
    );

    const result = await ky.get<BaseResponse<Content[]>>("contents", {
      searchParams: query,
    });
    return result;
  }),

  listContentsClientPortal: publicProcedure.input(queryContentSchema).query(async ({ input }) => {
    const populate = ["lastEditedBy"];
    const queryObj: Record<string, unknown> = {
      pagination: buildPagination(input.pagination?.pageIndex, input.pagination?.pageSize),
      sort: buildSort(input.sort?.sortBy, input.sort?.sortOrder),
      filters: buildFilters(input.filters),
    };

    const populateMapping: Record<ContentType, string[]> = {
      blog: ["blogPost"],
      service: ["servicePost.extra"],
      other: ["otherPost"],
      event: ["eventPost.event"],
      vessel: ["vesselPost.vessel"],
    };
    populate.push(...populateMapping[input.filters.type]);

    const query = qs.stringify(
      {
        ...queryObj,
        populate,
      },
      { addQueryPrefix: true }
    );

    const result = await ky.get<BaseResponse<Content[]>>("contents", {
      searchParams: query,
    });
    return result;
  }),

  updateStatus: protectedProcedure.input(updateBlogStateSchema).mutation(async ({ input }) => {
    const contentRequest: Pick<ContentRequest, "state"> = {
      state: input.state,
    };

    return ky.put<BaseResponse<Content>>(`contents/${input.documentId}`, {
      data: contentRequest,
    });
  }),

  updateVisible: protectedProcedure.input(updateVisibleBlogSchema).mutation(async ({ input }) => {
    const contentRequest: Pick<ContentRequest, "isHidden"> = {
      isHidden: input.isHidden,
    };

    return ky.put<BaseResponse<Content>>(`contents/${input.documentId}`, {
      data: contentRequest,
    });
  }),

  publish: protectedProcedure.input(publishContentSchema).mutation(async ({ input }) => {
    // find latest content version and update state to published
    const query = qs.stringify(
      {
        filters: {
          content: {
            documentId: {
              $eq: input.documentId,
            },
          },
        },
        sort: {
          createdAt: "desc",
        },
        limit: 1,
      },
      { addQueryPrefix: true }
    );
    const contentVersion = await ky.get<BaseResponse<ContentVersion[]>>(
      `content-versions?${query}`
    );
    const latestContentVersion = contentVersion.data[0];
    if (!latestContentVersion) {
      throw new Error("Content version not found");
    }

    if (input.type === "now") {
      const contentRequest: Partial<ContentRequest> = {
        state: "published",
        releasedAt: new Date(),
      };
      return ky.put<BaseResponse<Content>>(`contents/${input.documentId}`, {
        data: contentRequest,
      });
    }

    if (input.type === "schedule") {
      const contentRequest: Partial<ContentRequest> = {
        state: "pending",
        releasedAt: input.date,
      };
      return ky.put<BaseResponse<Content>>(`contents/${input.documentId}`, {
        data: contentRequest,
      });
    }
  }),

  delete: protectedProcedure.input(deleteBlogSchema).mutation(async ({ input }) => {
    const populateMapping: Record<ContentType, string[]> = {
      blog: ["blogPost.thumbnail"],
      service: ["servicePost"],
      other: ["otherPost"],
      event: ["eventPost"],
      vessel: ["vesselPost.files"],
    };

    const query = qs.stringify({
      populate: ["contentVersions", ...populateMapping[input.type]],
    });

    const content = (
      await ky.get<BaseResponse<Content>>(`contents/${input.documentId}`, {
        searchParams: query,
      })
    ).data;

    const contentVersionRequests = content.contentVersions.map((contentVersion) =>
      ky.delete(`content-versions/${contentVersion.documentId}`)
    );

    const baseResourceRequests = [
      ky.delete(`contents/${input.documentId}`),
      ...contentVersionRequests,
    ];

    if (content.type === "blog" && content.blogPost) {
      // delete blog post and media
      const blogPostRequests = [
        ky.delete(`blog-posts/${content.blogPost.documentId}`),
        ky.delete(`upload/files/${content.blogPost.thumbnail.id}`),
      ];
      baseResourceRequests.push(...blogPostRequests);
    }
    if (content.type === "service" && content.servicePost) {
      const servicePostRequests = ky.delete(`service-posts/${content.servicePost.documentId}`);
      baseResourceRequests.push(servicePostRequests);
    }
    if (content.type === "other" && content.otherPost) {
      const otherPostRequests = ky.delete(`other-posts/${content.otherPost.documentId}`);
      baseResourceRequests.push(otherPostRequests);
    }

    if (content.type === "event" && content.eventPost) {
      const eventPostRequests = ky.delete(`event-posts/${content.eventPost.documentId}`);
      baseResourceRequests.push(eventPostRequests);
    }

    if (content.type === "vessel" && content.vesselPost) {
      const vesselPostRequests = ky.delete(`vessel-posts/${content.vesselPost.documentId}`);
      baseResourceRequests.push(vesselPostRequests);
    }

    return Promise.all(baseResourceRequests);
  }),
});
