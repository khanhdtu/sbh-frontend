import { ContentRequest } from "@client/server/api/schemas/content/content";
import { ky } from "@client/services/ky";
import { BaseResponse, Content, ContentState, ContentType, SEO } from "@workspace/schemas/content";

import {
  createAndOutdateLatestContentVersion,
  createLatestContentVersion,
} from "./content-version";

export const getContentById = async (documentId: string) => {
  const content = await ky.get<BaseResponse<Content>>(`contents/${documentId}`);
  return content.data;
};

export const createContent = async ({
  body,
  userId,
  seo,
  type,
  state,
}: {
  body: string;
  userId: number;
  seo?: SEO;
  type: ContentType;
  state?: ContentState;
}) => {
  const contentVersion = await createLatestContentVersion(body);

  const contentRequest: ContentRequest = {
    type: type,
    state: "draft",
    isHidden: false,
    contentVersions: {
      connect: [
        {
          id: contentVersion.id,
          documentId: contentVersion.documentId,
        },
      ],
    },
    lastEditedBy: {
      id: userId,
    },
    lastEditedAt: new Date(),
    seo: seo,
  };

  if (state) {
    contentRequest.state = state;
  }

  const contentResult = (
    await ky.post<BaseResponse<Content>>("contents", {
      data: contentRequest,
    })
  ).data;
  return contentResult;
};

export const updateContent = async ({
  documentId,
  body,
  seo,
  type,
  userId,
  state,
}: {
  documentId: string;
  body: string;
  seo?: SEO;
  type: ContentType;
  userId: number;
  state?: ContentState;
}) => {
  const content = await getContentById(documentId);
  const contentVersion = await createAndOutdateLatestContentVersion(body, documentId);
  const contentRequest: Partial<ContentRequest> = {
    type: type,
    contentVersions: {
      connect: [
        {
          id: contentVersion.id,
          documentId: contentVersion.documentId,
        },
      ],
    },
    lastEditedBy: {
      id: userId,
    },
    lastEditedAt: new Date(),
    seo: seo,
  };

  if (state) {
    contentRequest.state = state;
  }

  // CREATE CONTENT VERSION AND UPDATE CONTENT
  if (content.state === "published") {
    contentRequest.state = "modified";
  }

  const result = await ky.put<BaseResponse<Content>>(`contents/${documentId}`, {
    data: contentRequest,
  });
  return result.data;
};
