import { api } from "@admin/trpc/react";
import { Content, ContentType } from "@workspace/schemas/content/content";

export function useInvalidateContent() {
  const utils = api.useUtils();

  return (type: ContentType, content?: Content) => {
    utils.content.list.invalidate(undefined, {
      refetchType: "all",
    });

    if (type === "blog" && content?.blogPost?.documentId) {
      utils.blogPost.getById.invalidate({ documentId: content.blogPost.documentId });
    }
    if (type === "service" && content?.servicePost?.documentId) {
      utils.servicePost.getExtras.invalidate(undefined, {
        refetchType: "all",
      });
      utils.servicePost.getById.invalidate({ documentId: content.servicePost.documentId });
    }
    if (type === "event" && content?.eventPost?.documentId) {
      utils.eventPost.getEvents.invalidate(undefined, {
        refetchType: "all",
      });
      utils.eventPost.getById.invalidate({ documentId: content.eventPost.documentId });
    }
    if (type === "other" && content?.otherPost?.documentId) {
      utils.otherPost.getTypeUsed.invalidate(undefined, {
        refetchType: "all",
      });
      utils.otherPost.getById.invalidate({ documentId: content.otherPost.documentId });
    }
    if (type === "vessel" && content?.vesselPost?.documentId) {
      utils.vesselPost.getVessels.invalidate(undefined, {
        refetchType: "all",
      });
      utils.vesselPost.getById.invalidate({ documentId: content.vesselPost.documentId });
    }
  };
}
