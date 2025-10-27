import { CreateContentVersion } from "@admin/server/api/schemas/content/content";
import { ky } from "@admin/services/ky";
import { TRPCError } from "@trpc/server";
import { BaseResponse, ContentVersion, ContentVersionType } from "@workspace/schemas/content";
import qs from "qs";

export const createAndOutdateLatestContentVersion = async (
  body: string,
  contentDocumentId: string
): Promise<ContentVersion> => {
  const contentVersion = await createLatestContentVersion(body);
  const latestContentVersion = await getLatestContentVersion(contentDocumentId);
  if (latestContentVersion.type === "latest") {
    await ky.put<BaseResponse<ContentVersion>>(
      `content-versions/${latestContentVersion.documentId}`,
      {
        data: { type: "outdated" },
      }
    );
  }
  return contentVersion;
};

export const createLatestContentVersion = async (body: string): Promise<ContentVersion> => {
  const contentVersionRequest: CreateContentVersion = {
    body: body,
    type: "latest",
  };
  const contentVersion = (
    await ky.post<BaseResponse<ContentVersion>>("content-versions", {
      data: contentVersionRequest,
    })
  ).data;

  return contentVersion;
};

export const getLatestContentVersion = async (
  contentDocumentId: string
): Promise<ContentVersion> => {
  const query = qs.stringify({
    filters: {
      $and: [
        {
          content: {
            documentId: {
              $eq: contentDocumentId,
            },
          },
        },
      ],
    },
    sort: {
      createdAt: "desc",
    },
    limit: 1,
  });
  const latestContentVersion = await ky.get<BaseResponse<ContentVersion[]>>(
    `content-versions?${query}`
  );
  if (latestContentVersion.data.length === 0) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Latest content version not found" });
  }
  return latestContentVersion.data[0];
};
