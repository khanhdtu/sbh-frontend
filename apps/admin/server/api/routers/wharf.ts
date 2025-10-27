import { createTRPCRouter, protectedProcedure } from "@admin/server/api/trpc";
import { uploadMedia } from "@admin/server/lib/media";
import { ky } from "@admin/services/ky";
import { BaseResponse } from "@workspace/schemas/api-response";
import { CustomWharf } from "@workspace/schemas/wharf";
import qs from "qs";

import { uploadMediaSchema } from "../schemas/media";
import { WharfForm } from "../schemas/vessel/wharf";
import {
  createCustomWharfSchema,
  deleteCustomWharfSchema,
  getCustomWharfByIdSchema,
  queryCustomWharfSchema,
  updateCustomWharfSchema,
} from "../schemas/wharf";

const buildPagination = (pageIndex?: number, pageSize?: number) => ({
  page: (pageIndex ?? 0) + 1,
  pageSize,
});

const buildSort = (sortBy?: string, sortOrder?: string) =>
  sortBy && sortOrder ? [`${sortBy}:${sortOrder}`] : [`createdAt:desc`];

const buildQueryFilter = (query?: string) =>
  query
    ? {
        $or: [{ displayName: { $containsi: query } }],
      }
    : undefined;

const buildFilters = (filters?: { displayName?: string }) => {
  if (!filters) return undefined;

  const filterConditions = [buildQueryFilter(filters.displayName)].filter(Boolean);

  return filterConditions.length > 0 ? { $and: filterConditions } : undefined;
};

const uploadWharfImage = (file: File) => {
  const mediaRequest = {
    files: [file],
    fileInfo: {
      name: file.name,
      folder: "wharves",
    },
  };
  return uploadMedia(uploadMediaSchema.parse(mediaRequest));
};

export const wharvesRouter = createTRPCRouter({
  getAll: protectedProcedure.query(async () => {
    const query = qs.stringify(
      {
        pagination: {
          pageSize: 1000,
        },
        sort: ["displayName:asc"],
      },
      { addQueryPrefix: true }
    );

    const response = await ky.get<BaseResponse<WharfForm[]>>(`wharves${query}`);
    return response;
  }),
  list: protectedProcedure.input(queryCustomWharfSchema).query(async ({ input }) => {
    const queryObj: Record<string, unknown> = {
      pagination: buildPagination(input.pagination?.pageIndex, input.pagination?.pageSize),
      sort: buildSort(input.sort?.sortBy, input.sort?.sortOrder),
      filters: buildFilters(input.filters),
    };
    const query = qs.stringify(queryObj, { addQueryPrefix: true });
    return ky.get<BaseResponse<CustomWharf[]>>(`wharves${query}`);
  }),
  getById: protectedProcedure.input(getCustomWharfByIdSchema).query(async ({ input }) => {
    const queryObj: Record<string, unknown> = {
      populate: ["media"],
    };
    const query = qs.stringify(queryObj, { addQueryPrefix: true });
    return ky.get<BaseResponse<CustomWharf>>(`wharves/${input.documentId}${query}`);
  }),
  create: protectedProcedure.input(createCustomWharfSchema).mutation(async ({ input }) => {
    const { data, file } = input;
    const uploadedImage = await uploadWharfImage(file);
    const body = {
      data: {
        lat: data.lat.toString(),
        lon: data.lon.toString(),
        displayName: data.displayName,
        description: data.description,
        media: uploadedImage[0].id,
      },
    };
    return ky.post<BaseResponse<CustomWharf>>(`wharves`, body);
  }),
  update: protectedProcedure.input(updateCustomWharfSchema).mutation(async ({ input }) => {
    const { data, file } = input;

    const wharf = await (
      await ky.get<BaseResponse<CustomWharf>>(`wharves/${data.documentId}`)
    ).data;

    let mediaId: number | undefined;
    if (file && file.name !== wharf.media?.name) {
      const uploadedImage = await uploadWharfImage(file);
      mediaId = uploadedImage[0].id;
    } else {
      mediaId = wharf.media?.id;
    }
    const body = {
      data: {
        lat: data.lat.toString(),
        lon: data.lon.toString(),
        displayName: data.displayName,
        description: data.description,
        media: mediaId,
      },
    };

    return ky.put<BaseResponse<CustomWharf>>(`wharves/${data.documentId}`, body);
  }),
  delete: protectedProcedure.input(deleteCustomWharfSchema).mutation(async ({ input }) => {
    return ky.delete(`wharves/${input.documentId}`);
  }),
});
