import VesselPostDetailForm from "@admin/app/(authed)/content/_component/vessel/form";
import { api } from "@admin/trpc/react";
import { ContentType } from "@workspace/schemas/content";
import { LoadingSpinner } from "@workspace/ui/components/loading-spinner";
import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";
import { toast } from "sonner";

function VesselEditPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const {
    data: vesselPost,
    error,
    isLoading,
  } = api.vesselPost.getById.useQuery({
    documentId: id,
  });

  const type: ContentType = "vessel";

  useEffect(() => {
    if (error) {
      toast.error("Failed to load vessel post");
      router.push(`/content?type=${type}`);
    }
  }, [error, router, type]);

  useEffect(() => {
    if (vesselPost?.content.isHidden) {
      toast.error("Content is hidden");
      router.push(`/content?type=${type}`);
    }
  }, [vesselPost, router, type]);

  return isLoading ? (
    <LoadingSpinner size="lg" />
  ) : (
    <VesselPostDetailForm
      mode="update"
      vesselPost={{
        ...vesselPost!,
        vessel: {
          id: vesselPost?.vessel?.id.toString() ?? "",
          vesselName: vesselPost?.vessel?.vesselName ?? "",
        },
      }}
    />
  );
}

export default VesselEditPage;
