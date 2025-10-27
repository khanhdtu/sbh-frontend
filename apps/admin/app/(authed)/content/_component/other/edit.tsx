import OtherPostDetailForm from "@admin/app/(authed)/content/_component/other/form";
import { api } from "@admin/trpc/react";
import { ContentType } from "@workspace/schemas/content";
import { LoadingSpinner } from "@workspace/ui/components/loading-spinner";
import { useParams } from "next/navigation";
import router from "next/router";
import { useEffect } from "react";
import { toast } from "sonner";

function OtherEditPage() {
  const { id } = useParams<{ id: string }>();

  const {
    data: otherPost,
    error,
    isLoading,
  } = api.otherPost.getById.useQuery({
    documentId: id,
  });

  const type: ContentType = "other";

  useEffect(() => {
    if (error) {
      toast.error("Failed to load other post");
      router.push(`/content?type=${type}`);
    }
  }, [error, router, type]);

  useEffect(() => {
    if (otherPost?.content.isHidden) {
      toast.error("Content is hidden");
      router.push(`/content?type=${type}`);
    }
  }, [otherPost, router, type]);

  return isLoading ? (
    <LoadingSpinner size="lg" />
  ) : (
    <OtherPostDetailForm mode="update" otherPost={otherPost} />
  );
}

export default OtherEditPage;
