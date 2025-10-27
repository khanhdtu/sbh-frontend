import ServicePostDetailForm from "@admin/app/(authed)/content/_component/service/form";
import { api } from "@admin/trpc/react";
import { ContentType } from "@workspace/schemas/content";
import { LoadingSpinner } from "@workspace/ui/components/loading-spinner";
import { useParams } from "next/navigation";
import router from "next/router";
import { useEffect } from "react";
import { toast } from "sonner";

function ServiceEditPage() {
  const { id } = useParams<{ id: string }>();

  const {
    data: servicePost,
    error,
    isLoading,
  } = api.servicePost.getById.useQuery({
    documentId: id,
  });

  const type: ContentType = "service";

  useEffect(() => {
    if (error) {
      toast.error("Failed to load service post");
      router.push(`/content?type=${type}`);
    }
  }, [error, router, type]);

  useEffect(() => {
    if (servicePost?.content.isHidden) {
      toast.error("Content is hidden");
      router.push(`/content?type=${type}`);
    }
  }, [servicePost, router, type]);

  return isLoading ? (
    <LoadingSpinner size="lg" />
  ) : (
    <ServicePostDetailForm mode="update" servicePost={servicePost} />
  );
}

export default ServiceEditPage;
