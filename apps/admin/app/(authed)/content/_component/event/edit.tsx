import EventPostDetailForm from "@admin/app/(authed)/content/_component/event/form";
import { api } from "@admin/trpc/react";
import { ContentType } from "@workspace/schemas/content";
import { LoadingSpinner } from "@workspace/ui/components/loading-spinner";
import { useParams } from "next/navigation";
import router from "next/router";
import { useEffect } from "react";
import { toast } from "sonner";

function EventEditPage() {
  const { id } = useParams<{ id: string }>();

  const {
    data: eventPost,
    error,
    isLoading,
  } = api.eventPost.getById.useQuery({
    documentId: id,
  });

  const type: ContentType = "event";

  useEffect(() => {
    if (error) {
      toast.error("Failed to load event post");
      router.push(`/content?type=${type}`);
    }
  }, [error, router, type]);

  useEffect(() => {
    if (eventPost?.content.isHidden) {
      toast.error("Content is hidden");
      router.push(`/content?type=${type}`);
    }
  }, [eventPost, router, type]);

  return isLoading ? (
    <LoadingSpinner size="lg" />
  ) : (
    <EventPostDetailForm mode="update" eventPost={eventPost} />
  );
}

export default EventEditPage;
