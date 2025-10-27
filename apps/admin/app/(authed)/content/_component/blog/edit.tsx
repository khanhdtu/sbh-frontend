import BlogPostDetailForm from "@admin/app/(authed)/content/_component/blog/form";
import { api } from "@admin/trpc/react";
import { ContentType } from "@workspace/schemas/content";
import { LoadingSpinner } from "@workspace/ui/components/loading-spinner";
import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";
import { toast } from "sonner";

function BlogEditPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const {
    data: blogPost,
    error,
    isLoading,
  } = api.blogPost.getById.useQuery({
    documentId: id,
  });

  const type: ContentType = "blog";

  useEffect(() => {
    if (error) {
      toast.error("Failed to load blog post");
      router.push(`/content?type=${type}`);
    }
  }, [error, router, type]);

  useEffect(() => {
    if (blogPost?.content.isHidden) {
      toast.error("Content is hidden");
      router.push(`/content?type=${type}`);
    }
  }, [blogPost, router, type]);

  return isLoading ? (
    <LoadingSpinner size="lg" />
  ) : (
    <BlogPostDetailForm mode="update" blogPost={blogPost} />
  );
}

export default BlogEditPage;
